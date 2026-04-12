"use server";

import { updateShoppingListItem } from "@/lib/mealie";

export async function toggleShoppingItem(
  listId: string,
  itemId: string,
  checked: boolean
) {
  await updateShoppingListItem(listId, itemId, checked);
}
