/**
 * One-off audit: walk every recipe ingredient in Mealie, group the food
 * names by which (if any) of our keyword categories they match, and print
 * the unmatched ones grouped alphabetically. Run with:
 *
 *   pnpm tsx scripts/audit-categories.ts
 *
 * The output of the "Other" bucket is what we feed back into
 * src/lib/shopping-list.ts so the shopping list stops dumping common
 * ingredients into Other.
 */

import { config } from "dotenv";
import { matchCategory } from "../src/lib/shopping-list";

config({ path: ".env.local" });

const URL = process.env.MEALIE_URL!;
const TOKEN = process.env.MEALIE_TOKEN!;

if (!URL || !TOKEN) {
  console.error("Missing MEALIE_URL or MEALIE_TOKEN in .env.local");
  process.exit(1);
}

async function api<T>(path: string): Promise<T> {
  const res = await fetch(`${URL}${path}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!res.ok) {
    throw new Error(`${path} → ${res.status}`);
  }
  return res.json();
}

type RecipeSummary = { id: string; slug: string; name: string };
type Recipe = {
  recipeIngredient: Array<{
    food?: { name: string } | null;
    note?: string | null;
    display?: string | null;
  }>;
};

async function main() {
  // 1. Page through all recipe summaries
  const summaries: RecipeSummary[] = [];
  let page = 1;
  while (true) {
    const res = await api<{ items: RecipeSummary[]; next?: string | null }>(
      `/api/recipes?page=${page}&perPage=100`
    );
    summaries.push(...res.items);
    if (!res.next || res.items.length === 0) break;
    page += 1;
    if (page > 50) break; // safety
  }
  console.log(`Found ${summaries.length} recipes`);

  // 2. Fetch each recipe's ingredients
  const foodNames = new Set<string>();
  let done = 0;
  for (const s of summaries) {
    try {
      const r = await api<Recipe>(`/api/recipes/${s.slug}`);
      for (const ing of r.recipeIngredient || []) {
        const name = ing.food?.name?.trim();
        if (name) foodNames.add(name.toLowerCase());
      }
    } catch (e) {
      console.warn(`  skip ${s.slug}: ${e}`);
    }
    done++;
    if (done % 25 === 0) console.log(`  ${done}/${summaries.length}`);
  }
  console.log(`Collected ${foodNames.size} unique food names`);

  // 3. Bucket by current matchCategory
  const byCategory = new Map<string, string[]>();
  const unmatched: string[] = [];
  for (const name of foodNames) {
    const cat = matchCategory(name);
    if (cat) {
      const arr = byCategory.get(cat) || [];
      arr.push(name);
      byCategory.set(cat, arr);
    } else {
      unmatched.push(name);
    }
  }

  console.log("\n=== MATCHED ===");
  const cats = Array.from(byCategory.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  for (const [cat, names] of cats) {
    console.log(`\n${cat} (${names.length}):`);
    console.log("  " + names.sort().join(", "));
  }

  console.log(`\n=== UNMATCHED (${unmatched.length}) ===`);
  console.log(unmatched.sort().join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
