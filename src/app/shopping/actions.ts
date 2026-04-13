"use server";

import {
  updateShoppingListItem,
  createShoppingList,
  addRecipeToShoppingList,
} from "@/lib/mealie";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function toggleShoppingItem(
  listId: string,
  itemId: string,
  checked: boolean
) {
  await updateShoppingListItem(listId, itemId, checked);
}

export async function toggleMergedShoppingItems(
  listId: string,
  itemIds: string[],
  checked: boolean
) {
  await Promise.all(
    itemIds.map((id) => updateShoppingListItem(listId, id, checked))
  );
}

export async function createListAction(formData: FormData) {
  const name = formData.get("name") as string;
  if (!name?.trim()) return;

  const list = await createShoppingList(name.trim());
  revalidatePath("/shopping");
  redirect(`/shopping/${list.id}`);
}

export async function addRecipeToListAction(listId: string, recipeId: string) {
  await addRecipeToShoppingList(listId, recipeId);
  revalidatePath(`/shopping/${listId}`);
}
