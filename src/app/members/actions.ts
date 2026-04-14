"use server";

import { revalidatePath } from "next/cache";
import { initMealieAuth } from "@/lib/mealie-auth";
import {
  createInviteToken,
  updateMemberPermissions,
} from "@/lib/mealie";

export async function createInviteAction(uses: number) {
  await initMealieAuth();
  try {
    const token = await createInviteToken(uses);
    revalidatePath("/members");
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
    revalidatePath("/members");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
