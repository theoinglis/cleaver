"use server";

import {
  createMealPlanEntry,
  deleteMealPlanEntry,
  searchRecipes,
  addRecipeToShoppingList,
} from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { revalidatePath } from "next/cache";

export async function addMealAction(formData: FormData) {
  await initMealieAuth();
  const date = formData.get("date") as string;
  const entryType = formData.get("entryType") as string;
  const recipeId = formData.get("recipeId") as string | null;
  const title = formData.get("title") as string | null;

  await createMealPlanEntry(date, entryType, recipeId || null, title || undefined);
  revalidatePath("/planner");
}

export async function deleteMealAction(id: number) {
  await initMealieAuth();
  await deleteMealPlanEntry(id);
  revalidatePath("/planner");
}

export async function searchRecipesAction(query: string) {
  await initMealieAuth();
  if (!query || query.length < 2) return [];
  const { items } = await searchRecipes(query);
  return items.map((r) => ({ id: r.id, name: r.name, slug: r.slug }));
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
