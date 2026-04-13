import { cookies } from "next/headers";
import type { User } from "./types";

const MEALIE_URL = process.env.MEALIE_URL!;
const COOKIE_NAME = "mealie_token";

export async function getToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

export async function setToken(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearToken(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const token = await getToken();
    const authToken = token || process.env.MEALIE_TOKEN;
    if (!authToken) return null;

    const res = await fetch(`${MEALIE_URL}/api/users/self`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function login(
  username: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  const body = new URLSearchParams({
    username,
    password,
    remember_me: "true",
  });

  const res = await fetch(`${MEALIE_URL}/api/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    if (res.status === 401) {
      return { success: false, error: "Invalid email or password" };
    }
    return { success: false, error: "Login failed. Please try again." };
  }

  const data = await res.json();
  await setToken(data.access_token);
  return { success: true };
}

export async function updateProfile(data: {
  fullName?: string;
  email?: string;
  username?: string;
}): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  const authToken = token || process.env.MEALIE_TOKEN;
  if (!authToken) return { success: false, error: "Not authenticated" };

  const headers = {
    Authorization: `Bearer ${authToken}`,
    "Content-Type": "application/json",
  };

  // Get current user first
  const userRes = await fetch(`${MEALIE_URL}/api/users/self`, {
    headers,
    cache: "no-store",
  });
  if (!userRes.ok) return { success: false, error: "Not authenticated" };
  const user = await userRes.json();

  const res = await fetch(`${MEALIE_URL}/api/users/${user.id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ ...user, ...data }),
  });

  if (!res.ok) {
    return { success: false, error: "Failed to update profile" };
  }
  return { success: true };
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  const authToken = token || process.env.MEALIE_TOKEN;
  if (!authToken) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${MEALIE_URL}/api/users/password`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  if (!res.ok) {
    if (res.status === 400) {
      return { success: false, error: "Current password is incorrect" };
    }
    return { success: false, error: "Failed to change password" };
  }
  return { success: true };
}
