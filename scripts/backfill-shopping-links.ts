/**
 * One-shot backfill: walk every shopping list in Mealie and, for each
 * recipe still referenced at the list level, fetch its ingredients and
 * snapshot (foodNameLower → recipeId) into our shopping_item_recipe_link
 * table. After this runs, the shopping page can show recipe origin even
 * for items where Mealie has lost the per-item link.
 *
 * Run with:
 *   pnpm dlx tsx scripts/backfill-shopping-links.ts
 *
 * Idempotent (recordLinks upserts) — safe to re-run.
 *
 * If multiple recipes contain the same food, last-write-wins per the
 * (listId, foodNameLower) primary key. Per the spec we accept that
 * inaccuracy: the goal is "every item shows some recipe" not "every
 * item shows the historically correct recipe".
 */

import { config } from "dotenv";

config({ path: ".env.local" });

const TOKEN = process.env.MEALIE_TOKEN;
if (!TOKEN) {
  console.error("Missing MEALIE_TOKEN in .env.local");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL in .env.local");
  process.exit(1);
}

async function main() {
  // Dynamic imports — static imports get hoisted above config() and the
  // db module would throw on missing DATABASE_URL at evaluation time.
  const {
    setRuntimeToken,
    getShoppingLists,
    getShoppingList,
    getRecipe,
    parseIngredients,
  } = await import("../src/lib/mealie");
  const { recordLinks } = await import("../src/lib/shopping-link-meta");

  setRuntimeToken(TOKEN!);

  const { items: lists } = await getShoppingLists();
  console.log(`Processing ${lists.length} shopping list(s)...`);

  let totalLinks = 0;
  for (const listSummary of lists) {
    const list = await getShoppingList(listSummary.id);
    const refs = list.recipeReferences || [];
    console.log(
      `\n${list.name} — ${refs.length} recipe ref(s), ${list.listItems.length} item(s)`
    );

    for (const ref of refs) {
      const slug = ref.recipe?.slug;
      const name = ref.recipe?.name;
      if (!slug) {
        console.log(`  skip (no recipe.slug)`);
        continue;
      }
      try {
        const recipe = await getRecipe(slug);
        const ingredients = recipe.recipeIngredient || [];

        // Collect food names. Ingredients with a linked Mealie food are
        // easy; for the rest (free-text notes) we NLP-parse the display/
        // note text to extract the food name. Same approach as the
        // shopping list's enrichItems.
        const linkedNames: string[] = [];
        const toParse: string[] = [];
        for (const ing of ingredients) {
          if (ing.food?.name?.trim()) {
            linkedNames.push(ing.food.name.trim());
            continue;
          }
          const text = (
            ing.display ||
            ing.originalText ||
            ing.note ||
            ""
          ).trim();
          if (text) toParse.push(text);
        }

        let parsedNames: string[] = [];
        if (toParse.length > 0) {
          try {
            const parsed = await parseIngredients(toParse);
            parsedNames = parsed
              .map((p) => p?.ingredient?.food?.name?.trim())
              .filter((n): n is string => !!n);
          } catch (e) {
            console.warn(`  ${name}: parser failed — ${e}`);
          }
        }

        const foodNames = [...linkedNames, ...parsedNames];
        if (foodNames.length === 0) {
          console.log(`  ${name}: no food names extracted, skip`);
          continue;
        }
        await recordLinks({
          listId: list.id,
          recipeId: ref.recipeId,
          recipeScale: ref.recipeQuantity ?? 1,
          foodNames,
        });
        totalLinks += foodNames.length;
        console.log(
          `  ${name}: ${foodNames.length} food(s) linked (${linkedNames.length} prelinked, ${parsedNames.length} parsed)`
        );
      } catch (e) {
        console.warn(`  ${name ?? slug}: failed — ${e}`);
      }
    }
  }

  console.log(`\nDone. Wrote ~${totalLinks} link rows (last-write-wins).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
