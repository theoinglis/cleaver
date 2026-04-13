"use server";

import {
  createCategory,
  createTag,
  updateCategory,
  updateTag,
  deleteCategory,
  deleteTag,
} from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { revalidatePath } from "next/cache";

export async function createCategoryAction(name: string) {
  await initMealieAuth();
  const cat = await createCategory(name);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
  return cat;
}

export async function createTagAction(name: string) {
  await initMealieAuth();
  const tag = await createTag(name);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
  return tag;
}

export async function updateCategoryAction(id: string, name: string) {
  await initMealieAuth();
  await updateCategory(id, name);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
}

export async function updateTagAction(id: string, name: string) {
  await initMealieAuth();
  await updateTag(id, name);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
}

export async function deleteCategoryAction(id: string) {
  await initMealieAuth();
  await deleteCategory(id);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
}

export async function deleteTagAction(id: string) {
  await initMealieAuth();
  await deleteTag(id);
  revalidatePath("/organizers");
  revalidatePath("/recipes");
}
