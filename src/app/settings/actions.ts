"use server";

import { revalidatePath } from "next/cache";
import { initMealieAuth } from "@/lib/mealie-auth";
import {
  createCategory,
  createTag,
  updateCategory,
  updateTag,
  deleteCategory,
  deleteTag,
  createInviteToken,
  updateMemberPermissions,
  updateHouseholdPreferences,
} from "@/lib/mealie";
import type { HouseholdPreferences } from "@/lib/types";

// Categories & Tags

export async function createCategoryAction(name: string) {
  await initMealieAuth();
  const cat = await createCategory(name);
  revalidatePath("/settings");
  revalidatePath("/recipes");
  return cat;
}

export async function createTagAction(name: string) {
  await initMealieAuth();
  const tag = await createTag(name);
  revalidatePath("/settings");
  revalidatePath("/recipes");
  return tag;
}

export async function updateCategoryAction(id: string, name: string) {
  await initMealieAuth();
  await updateCategory(id, name);
  revalidatePath("/settings");
  revalidatePath("/recipes");
}

export async function updateTagAction(id: string, name: string) {
  await initMealieAuth();
  await updateTag(id, name);
  revalidatePath("/settings");
  revalidatePath("/recipes");
}

export async function deleteCategoryAction(id: string) {
  await initMealieAuth();
  await deleteCategory(id);
  revalidatePath("/settings");
  revalidatePath("/recipes");
}

export async function deleteTagAction(id: string) {
  await initMealieAuth();
  await deleteTag(id);
  revalidatePath("/settings");
  revalidatePath("/recipes");
}

// Members

export async function createInviteAction(uses: number) {
  await initMealieAuth();
  try {
    const token = await createInviteToken(uses);
    revalidatePath("/settings");
    return { success: true, token: token.token };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function updatePermissionsAction(
  userId: string,
  permissions: {
    canInvite: boolean;
    canManage: boolean;
    canOrganize: boolean;
  }
) {
  await initMealieAuth();
  try {
    await updateMemberPermissions(userId, permissions);
    revalidatePath("/settings");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

// Household preferences

export async function updatePreferencesAction(
  prefs: Partial<HouseholdPreferences>
) {
  await initMealieAuth();
  try {
    await updateHouseholdPreferences(prefs);
    revalidatePath("/settings");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
