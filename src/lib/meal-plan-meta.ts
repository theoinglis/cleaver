import { inArray, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { mealPlanEntryMeta, type MealPlanEntryMeta } from "@/lib/db/schema";

/**
 * Fetch meta for a set of Mealie meal plan entry ids.
 * Returns a Map keyed by mealieEntryId for O(1) lookups while rendering.
 */
export async function getMetaForEntries(
  ids: string[]
): Promise<Map<string, MealPlanEntryMeta>> {
  if (ids.length === 0) return new Map();
  const rows = await db
    .select()
    .from(mealPlanEntryMeta)
    .where(inArray(mealPlanEntryMeta.mealieEntryId, ids));
  return new Map(rows.map((r) => [r.mealieEntryId, r]));
}

export async function upsertMeta(input: {
  mealieEntryId: string;
  servings: number;
  parentEntryId?: string | null;
}): Promise<void> {
  await db
    .insert(mealPlanEntryMeta)
    .values({
      mealieEntryId: input.mealieEntryId,
      servings: input.servings,
      parentEntryId: input.parentEntryId ?? null,
    })
    .onConflictDoUpdate({
      target: mealPlanEntryMeta.mealieEntryId,
      set: {
        servings: input.servings,
        parentEntryId: input.parentEntryId ?? null,
        updatedAt: new Date(),
      },
    });
}

export async function deleteMeta(mealieEntryId: string): Promise<void> {
  await db
    .delete(mealPlanEntryMeta)
    .where(eq(mealPlanEntryMeta.mealieEntryId, mealieEntryId));
}
