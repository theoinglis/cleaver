"use server";

import {
  createCategory,
  createTag,
  updateCategory,
  updateTag,
  deleteCategory,
  deleteTag,
} from "@/lib/mealie";
import { revalidatePath } from "next/cache";

export async function createCategoryAction(name: string) {
  const cat = await createCategory(name);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
  return cat;
}

export async function createTagAction(name: string) {
  const tag = await createTag(name);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
  return tag;
}

export async function updateCategoryAction(id: string, name: string) {
  await updateCategory(id, name);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
}

export async function updateTagAction(id: string, name: string) {
  await updateTag(id, name);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
}

export async function deleteCategoryAction(id: string) {
  await deleteCategory(id);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
}

export async function deleteTagAction(id: string) {
  await deleteTag(id);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
}
