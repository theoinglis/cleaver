import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AccountForm } from "./account-form";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <AccountForm user={user} />;
}
