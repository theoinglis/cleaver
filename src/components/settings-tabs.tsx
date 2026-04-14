"use client";

import { useState } from "react";
import { css } from "styled-system/css";
import type {
  HouseholdMember,
  InviteToken,
  HouseholdPreferences,
  HouseholdStatistics,
  CategoryOrTag,
} from "@/lib/types";
import { SettingsGeneral } from "./settings-general";
import { SettingsMembers } from "./settings-members";
import { SettingsOrganise } from "./settings-organise";

const TABS = ["General", "Members", "Categories & Tags"] as const;
type Tab = (typeof TABS)[number];

export function SettingsTabs({
  members,
  invitations,
  preferences,
  statistics,
  categories,
  tags,
  currentUserId,
  canManage,
  defaultTab,
}: {
  members: HouseholdMember[];
  invitations: InviteToken[];
  preferences: HouseholdPreferences;
  statistics: HouseholdStatistics;
  categories: CategoryOrTag[];
  tags: CategoryOrTag[];
  currentUserId: string;
  canManage: boolean;
  defaultTab?: string;
}) {
  const initialTab: Tab =
    defaultTab === "members"
      ? "Members"
      : defaultTab === "organise"
        ? "Categories & Tags"
        : "General";
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);

  return (
    <div>
      {/* Tab bar */}
      <div
        className={css({
          display: "flex",
          gap: "0",
          borderBottom: "1px solid",
          borderColor: "neutral.200",
          mb: "28px",
        })}
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={css({
              px: "16px",
              py: "10px",
              bg: "transparent",
              border: "none",
              borderBottom: "2px solid",
              mb: "-1px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.15s",
            })}
            style={{
              borderBottomColor:
                activeTab === tab ? "#b8927c" : "transparent",
              color: activeTab === tab ? "#b8927c" : "#a3a3a3",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "General" && (
        <SettingsGeneral
          preferences={preferences}
          statistics={statistics}
          canManage={canManage}
        />
      )}
      {activeTab === "Members" && (
        <SettingsMembers
          members={members}
          invitations={invitations}
          currentUserId={currentUserId}
          canManage={canManage}
        />
      )}
      {activeTab === "Categories & Tags" && (
        <SettingsOrganise categories={categories} tags={tags} />
      )}
    </div>
  );
}
