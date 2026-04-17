"use server";

import {
  createMealPlanEntry,
  deleteMealPlanEntry,
  searchRecipes,
  addRecipeToShoppingList,
} from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { revalidatePath } from "next/cache";
import { upsertMeta, deleteMeta } from "@/lib/meal-plan-meta";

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
  }
  revalidatePath("/shopping");
}
