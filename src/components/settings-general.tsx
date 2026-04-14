"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { css } from "styled-system/css";
import type { HouseholdPreferences, HouseholdStatistics } from "@/lib/types";
import { updatePreferencesAction } from "@/app/settings/actions";
import { InstallAppButton } from "./install-prompt";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

interface PrefToggle {
  key: keyof HouseholdPreferences;
  label: string;
  description: string;
}

const TOGGLES: PrefToggle[] = [
  {
    key: "privateHousehold",
    label: "Private household",
    description: "Hide this household from other households in the group",
  },
  {
    key: "lockRecipeEditsFromOtherHouseholds",
    label: "Lock recipe edits",
    description: "Prevent other households from editing your recipes",
  },
  {
    key: "recipePublic",
    label: "Public recipes",
    description: "Make recipes publicly accessible by default",
  },
  {
    key: "recipeShowNutrition",
    label: "Show nutrition",
    description: "Display nutritional information on recipe pages",
  },
  {
    key: "recipeShowAssets",
    label: "Show assets",
    description: "Display file assets on recipe pages",
  },
  {
    key: "recipeLandscapeView",
    label: "Landscape view",
    description: "Use landscape layout for recipe pages",
  },
  {
    key: "recipeDisableComments",
    label: "Disable comments",
    description: "Turn off comments on recipe pages",
  },
];

export function SettingsGeneral({
  preferences: initialPrefs,
  statistics,
  canManage,
}: {
  preferences: HouseholdPreferences;
  statistics: HouseholdStatistics;
  canManage: boolean;
}) {
  const [prefs, setPrefs] = useState(initialPrefs);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  function handleToggle(key: keyof HouseholdPreferences) {
    if (!canManage) return;
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    save(updated);
  }

  function handleDayChange(day: number) {
    if (!canManage) return;
    const updated = { ...prefs, firstDayOfWeek: day };
    setPrefs(updated);
    save(updated);
  }

  function save(updated: HouseholdPreferences) {
    setMessage("");
    setError("");
    startTransition(async () => {
      const result = await updatePreferencesAction(updated);
      if (result.error) {
        setError(result.error);
      } else {
        setMessage("Saved");
        setTimeout(() => setMessage(""), 2000);
        router.refresh();
      }
    });
  }

  return (
    <div className={css({ display: "flex", flexDirection: "column", gap: "32px" })}>
      {/* Statistics */}
      <section>
        <h2
          className={css({
            fontSize: "16px",
            fontWeight: "700",
            color: "neutral.900",
            mb: "16px",
            pb: "8px",
            borderBottom: "1px solid",
            borderColor: "neutral.100",
          })}
        >
          Overview
        </h2>
        <div
          className={css({
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            gap: "12px",
          })}
        >
          <StatCard label="Recipes" value={statistics.totalRecipes} />
          <StatCard label="Members" value={statistics.totalUsers} />
          <StatCard label="Categories" value={statistics.totalCategories} />
          <StatCard label="Tags" value={statistics.totalTags} />
        </div>
      </section>

      {/* Install App */}
      <section>
        <h2
          className={css({
            fontSize: "16px",
            fontWeight: "700",
            color: "neutral.900",
            mb: "16px",
            pb: "8px",
            borderBottom: "1px solid",
            borderColor: "neutral.100",
          })}
        >
          App
        </h2>
        <div
          className={css({
            bg: "white",
            borderRadius: "12px",
            shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
            overflow: "hidden",
          })}
        >
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              px: "16px",
              py: "14px",
            })}
          >
            <div>
              <p className={css({ fontSize: "14px", fontWeight: "600", color: "neutral.800" })}>
                Install Cleaver
              </p>
              <p className={css({ fontSize: "13px", color: "neutral.400", mt: "2px" })}>
                Add to your home screen for the best experience
              </p>
            </div>
            <InstallAppButton />
          </div>
        </div>
      </section>

      {/* Preferences */}
      <section>
        <h2
          className={css({
            fontSize: "16px",
            fontWeight: "700",
            color: "neutral.900",
            mb: "16px",
            pb: "8px",
            borderBottom: "1px solid",
            borderColor: "neutral.100",
          })}
        >
          Preferences
        </h2>

        {(message || error) && (
          <p
            className={css({ fontSize: "13px", mb: "12px" })}
            style={{ color: error ? "#dc2626" : "#16a34a" }}
          >
            {error || message}
          </p>
        )}

        <div
          className={css({
            bg: "white",
            borderRadius: "12px",
            shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
            overflow: "hidden",
          })}
        >
          {TOGGLES.map((toggle) => (
            <div
              key={toggle.key}
              className={css({
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "16px",
                px: "16px",
                py: "14px",
                borderBottomWidth: "1px",
                borderBottomStyle: "solid",
                borderBottomColor: "neutral.100",
                _last: { borderBottom: "none" },
                opacity: isPending ? 0.6 : 1,
                transition: "opacity 0.15s",
              })}
            >
              <div>
                <p
                  className={css({
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "neutral.800",
                  })}
                >
                  {toggle.label}
                </p>
                <p
                  className={css({
                    fontSize: "13px",
                    color: "neutral.400",
                    mt: "2px",
                  })}
                >
                  {toggle.description}
                </p>
              </div>
              <Toggle
                checked={prefs[toggle.key] as boolean}
                onChange={() => handleToggle(toggle.key)}
                disabled={!canManage || isPending}
              />
            </div>
          ))}

          {/* First day of week */}
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              px: "16px",
              py: "14px",
              opacity: isPending ? 0.6 : 1,
              transition: "opacity 0.15s",
            })}
          >
            <div>
              <p
                className={css({
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "neutral.800",
                })}
              >
                First day of week
              </p>
              <p
                className={css({
                  fontSize: "13px",
                  color: "neutral.400",
                  mt: "2px",
                })}
              >
                Used for the meal planner calendar
              </p>
            </div>
            <select
              value={prefs.firstDayOfWeek}
              onChange={(e) => handleDayChange(Number(e.target.value))}
              disabled={!canManage || isPending}
              className={css({
                px: "10px",
                py: "6px",
                borderRadius: "6px",
                border: "1px solid",
                borderColor: "neutral.200",
                fontSize: "13px",
                color: "neutral.700",
                bg: "white",
                cursor: "pointer",
                outline: "none",
                _focus: { borderColor: "brand.400" },
              })}
            >
              {DAYS.map((day, i) => (
                <option key={i} value={i}>
                  {day}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div
      className={css({
        bg: "white",
        borderRadius: "10px",
        px: "16px",
        py: "14px",
        shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
      })}
    >
      <p
        className={css({
          fontSize: "24px",
          fontWeight: "700",
          color: "neutral.800",
          letterSpacing: "-0.02em",
        })}
      >
        {value.toLocaleString()}
      </p>
      <p
        className={css({
          fontSize: "13px",
          color: "neutral.400",
          fontWeight: "500",
          mt: "2px",
        })}
      >
        {label}
      </p>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  disabled: boolean;
}) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      className={css({
        w: "40px",
        h: "22px",
        borderRadius: "11px",
        position: "relative",
        border: "none",
        cursor: "pointer",
        flexShrink: 0,
        transition: "background 0.2s",
        _disabled: { opacity: 0.5, cursor: "not-allowed" },
      })}
      style={{ backgroundColor: checked ? "#b8927c" : "#d4d4d4" }}
    >
      <div
        className={css({
          w: "18px",
          h: "18px",
          borderRadius: "50%",
          bg: "white",
          position: "absolute",
          top: "2px",
          transition: "left 0.2s",
          shadow: "0 1px 3px rgba(0,0,0,0.15)",
        })}
        style={{ left: checked ? "20px" : "2px" }}
      />
    </button>
  );
}
