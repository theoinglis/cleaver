import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  shoppingItemRecipeLink,
  type ShoppingItemRecipeLink,
} from "@/lib/db/schema";

/**
 * Cleaver-side fallback that records "this food in this list came from
 * this recipe". Mirrors what Mealie tracks in its `recipeReferences`
 * array, but survives Mealie's manual edits + consolidate runs because
 * we key by (listId, foodNameLower) rather than by item id.
 */

export type RecipeLink = {
  recipeId: string;
  recipeScale: number | null;
};

/** Lookup table: foodNameLower -> recipe link, for one shopping list. */
export async function getLinksForList(
  listId: string
): Promise<Map<string, RecipeLink>> {
  const rows = await db
    .select()
    .from(shoppingItemRecipeLink)
    .where(eq(shoppingItemRecipeLink.mealieListId, listId));
  return new Map(
    rows.map((r) => [
      r.foodNameLower,
      { recipeId: r.mealieRecipeId, recipeScale: r.recipeScale },
    ])
  );
}

/**
 * Record the (food → recipe) origin for a batch of foods within one
 * shopping list. Upsert-by-pkey so re-adding the same recipe just
 * refreshes the row (e.g. if recipeScale changed).
 */
export async function recordLinks(input: {
  listId: string;
  recipeId: string;
  recipeScale?: number | null;
  foodNames: string[];
}): Promise<void> {
  const seen = new Set<string>();
  const rows = input.foodNames
    .map((n) => n.trim().toLowerCase())
    .filter((n) => n && (seen.has(n) ? false : (seen.add(n), true)))
    .map((foodNameLower) => ({
      mealieListId: input.listId,
      foodNameLower,
      mealieRecipeId: input.recipeId,
      recipeScale: input.recipeScale ?? null,
    }));

  if (rows.length === 0) return;

  // Drizzle's onConflictDoUpdate needs the columns spelled out; updatedAt
  // gets bumped, the rest reflects the latest add.
  for (const row of rows) {
    await db
      .insert(shoppingItemRecipeLink)
      .values(row)
      .onConflictDoUpdate({
        target: [
          shoppingItemRecipeLink.mealieListId,
          shoppingItemRecipeLink.foodNameLower,
        ],
        set: {
          mealieRecipeId: row.mealieRecipeId,
          recipeScale: row.recipeScale,
          updatedAt: new Date(),
        },
      });
  }
}

/** Drop the link if the food is no longer in the list. */
export async function deleteLink(
  listId: string,
  foodNameLower: string
): Promise<void> {
  await db
    .delete(shoppingItemRecipeLink)
    .where(
      and(
        eq(shoppingItemRecipeLink.mealieListId, listId),
        eq(shoppingItemRecipeLink.foodNameLower, foodNameLower)
      )
    );
}

export type ShoppingLinkRow = ShoppingItemRecipeLink;
