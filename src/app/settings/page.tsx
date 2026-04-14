import { css } from "styled-system/css";
import { initMealieAuth } from "@/lib/mealie-auth";
import { getCurrentUser } from "@/lib/auth";
import {
  getHouseholdMembers,
  getInviteTokens,
  getHouseholdPreferences,
  getHouseholdStatistics,
  getCategories,
  getTags,
} from "@/lib/mealie";
import { redirect } from "next/navigation";
import { SettingsTabs } from "@/components/settings-tabs";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await initMealieAuth();

  const [
    { items: members },
    invitations,
    preferences,
    statistics,
    { items: categories },
    { items: tags },
  ] = await Promise.all([
    getHouseholdMembers(),
    getInviteTokens(),
    getHouseholdPreferences(),
    getHouseholdStatistics(),
    getCategories(),
    getTags(),
  ]);

  return (
    <main
      className={css({
        maxW: "800px",
        mx: "auto",
        px: "24px",
        py: "32px",
        sm: { px: "48px", py: "40px" },
      })}
    >
      <h1
        className={css({
          fontSize: "28px",
          fontWeight: "700",
          color: "neutral.900",
          letterSpacing: "-0.02em",
          mb: "6px",
        })}
      >
        Settings
      </h1>
      <p
        className={css({
          fontSize: "15px",
          color: "neutral.500",
          mb: "28px",
        })}
      >
        Manage the {user.household} household.
      </p>

      <SettingsTabs
        members={members}
        invitations={invitations}
        preferences={preferences}
        statistics={statistics}
        categories={categories}
        tags={tags}
        currentUserId={user.id}
        canManage={user.canManage || user.admin}
        defaultTab={tab}
      />
    </main>
  );
}
