"use server";

import { updateProfile, changePassword } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateProfileAction(formData: FormData) {
  const fullName = formData.get("fullName") as string;
  const email = formData.get("email") as string;
  const username = formData.get("username") as string;

  const result = await updateProfile({ fullName, email, username });
  if (!result.success) {
    return { error: result.error };
  }

  revalidatePath("/account");
  return { success: true };
}

export async function changePasswordAction(formData: FormData) {
  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (newPassword !== confirmPassword) {
    return { error: "New passwords do not match" };
  }

  if (newPassword.length < 8) {
    return { error: "Password must be at least 8 characters" };
  }

  const result = await changePassword(currentPassword, newPassword);
  if (!result.success) {
    return { error: result.error };
  }

  return { success: true };
}
