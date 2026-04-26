"use server";

import {
  createMealPlanEntry,
  deleteMealPlanEntry,
  updateMealPlanEntry,
  searchRecipes,
  addRecipeToShoppingList,
  getRecipe,
} from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { revalidatePath } from "next/cache";
import { upsertMeta, deleteMeta, getMetaForEntries } from "@/lib/meal-plan-meta";
import { recordLinks } from "@/lib/shopping-link-meta";

export async function addMealAction(formData: FormData) {
  await initMealieAuth();
  const date = formData.get("date") as string;
  const entryType = formData.get("entryType") as string;
  const recipeId = formData.get("recipeId") as string | null;
  const title = formData.get("title") as string | null;
  const servingsRaw = formData.get("servings") as string | null;
  const parentEntryId = (formData.get("parentEntryId") as string | null) || null;

  const servings = servingsRaw ? Number(servingsRaw) : null;

  const entry = await createMealPlanEntry(
    date,
    entryType,
    recipeId || null,
    title || undefined
  );

  // Persist Cleaver-side meta: servings (if supplied) and parent for sides.
  if ((servings && servings > 0) || parentEntryId) {
    await upsertMeta({
      mealieEntryId: String(entry.id),
      servings: servings && servings > 0 ? servings : 1,
      parentEntryId: entryType === "side" ? parentEntryId : null,
    });
  }

  revalidatePath("/planner");
  revalidatePath("/");
}

export async function updateServingsAction(
  mealieEntryId: string | number,
  servings: number,
  parentEntryId?: string | null
) {
  await initMealieAuth();
  await upsertMeta({
    mealieEntryId: String(mealieEntryId),
    servings,
    parentEntryId: parentEntryId ?? null,
  });
  revalidatePath("/planner");
  revalidatePath("/");
}

export async function deleteMealAction(id: number) {
  await initMealieAuth();
  await deleteMealPlanEntry(id);
  await deleteMeta(String(id));
  revalidatePath("/planner");
  revalidatePath("/");
}

/**
 * Move a meal plan entry to a different date and/or entry type, used by
 * planner edit-mode drag-and-drop. If the entry was a side, dropping it on a
 * non-side section also clears its parent (it becomes its own meal). Dropping
 * a main on a "side" section makes it a side without a parent (orphan side).
 */
export async function moveMealAction(
  id: number,
  date: string,
  entryType: string
) {
  await initMealieAuth();
  await updateMealPlanEntry(id, { date, entryType });

  // If we changed the entryType, the parent linkage may no longer make sense
  // — clear it so the side doesn't render under a now-stale parent.
  const meta = (await getMetaForEntries([String(id)])).get(String(id));
  if (meta && meta.parentEntryId) {
    await upsertMeta({
      mealieEntryId: String(id),
      servings: meta.servings,
      parentEntryId: null,
    });
  }

  revalidatePath("/planner");
  revalidatePath("/");
}

export async function searchRecipesAction(query: string) {
  await initMealieAuth();
  if (!query || query.length < 2) return [];
  const { items } = await searchRecipes(query);
  return items.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    recipeServings: r.recipeServings,
    recipeYieldQuantity: r.recipeYieldQuantity,
    recipeYield: r.recipeYield,
  }));
}

export async function addMealsToShoppingListAction(
  listId: string,
  recipeIds: string[]
) {
  await initMealieAuth();
  for (const recipeId of recipeIds) {
    await addRecipeToShoppingList(listId, recipeId);

    // Snapshot which food names came from this recipe into our DB so the
    // shopping list can keep showing recipe origin even after Mealie's
    // own recipeReferences gets dropped (manual edits, consolidate, …).
    try {
      const recipe = await getRecipe(recipeId);
      const foodNames = (recipe.recipeIngredient || [])
        .map((ing) => ing.food?.name?.trim())
        .filter((n): n is string => !!n);
      if (foodNames.length > 0) {
        await recordLinks({
          listId,
          recipeId,
          recipeScale: 1,
          foodNames,
        });
      }
    } catch {
      // Best-effort — don't fail the whole add if we can't fetch the
      // recipe to record links.
    }
  }
  revalidatePath("/shopping");
}
