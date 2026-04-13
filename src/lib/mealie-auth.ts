import { getToken } from "./auth";
import { setRuntimeToken } from "./mealie";

/**
 * Call this at the top of server components/actions before using mealie functions.
 * Reads the auth token from cookies and injects it into the mealie client.
 * Only importable by server components (depends on next/headers via auth.ts).
 */
export async function initMealieAuth() {
  const token = await getToken();
  setRuntimeToken(token);
}
