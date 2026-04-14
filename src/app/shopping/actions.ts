"use server";

import {
  updateShoppingListItem,
  updateShoppingListItemNote,
  updateShoppingListItemQuantity,
  deleteShoppingListItem,
  addShoppingListItem,
  createShoppingList,
  addRecipeToShoppingList,
} from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function toggleShoppingItem(
  listId: string,
  itemId: string,
  checked: boolean
) {
  await initMealieAuth();
  await updateShoppingListItem(listId, itemId, checked);
}

export async function toggleMergedShoppingItems(
  listId: string,
  itemIds: string[],
  checked: boolean
) {
  await initMealieAuth();
  await Promise.all(
    itemIds.map((id) => updateShoppingListItem(listId, id, checked))
  );
}

export async function createListAction(formData: FormData) {
  await initMealieAuth();
  const name = formData.get("name") as string;
  if (!name?.trim()) return;

  const list = await createShoppingList(name.trim());
  revalidatePath("/shopping");
  redirect(`/shopping/${list.id}`);
}

export async function addItemAction(listId: string, note: string) {
  await initMealieAuth();
  if (!note.trim()) return;
  await addShoppingListItem(listId, note.trim());
  revalidatePath(`/shopping/${listId}`);
}

export async function addRecipeToListAction(listId: string, recipeId: string) {
  await initMealieAuth();
  await addRecipeToShoppingList(listId, recipeId);
  revalidatePath(`/shopping/${listId}`);
}

export async function updateItemNoteAction(
  listId: string,
  itemId: string,
  note: string
) {
  await initMealieAuth();
  await updateShoppingListItemNote(itemId, note);
  revalidatePath(`/shopping/${listId}`);
}

export async function updateItemQuantityAction(
  listId: string,
  itemId: string,
  quantity: number
) {
  await initMealieAuth();
  await updateShoppingListItemQuantity(itemId, quantity);
  revalidatePath(`/shopping/${listId}`);
}

export async function deleteItemAction(listId: string, itemId: string) {
  await initMealieAuth();
  await deleteShoppingListItem(itemId);
  revalidatePath(`/shopping/${listId}`);
}

export async function deleteItemsAction(listId: string, itemIds: string[]) {
  await initMealieAuth();
  await Promise.all(itemIds.map((id) => deleteShoppingListItem(id)));
  revalidatePath(`/shopping/${listId}`);
}
