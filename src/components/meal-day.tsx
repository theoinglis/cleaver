"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useTransition } from "react";
import { motion, useDragControls } from "framer-motion";
import { css } from "styled-system/css";
import { getRecipeImageUrl } from "@/lib/mealie";
import { MealPlanEntry } from "@/lib/types";
import type { MealPlanEntryMeta } from "@/lib/db/schema";
import { RecipePlaceholder } from "@/components/recipe-placeholder";
import { SunGauge } from "@/components/sun-gauge";
import { ServingsEditor } from "@/components/servings-editor";
import { DeleteMealButton } from "@/components/delete-meal-button";
import { usePlannerEditing } from "@/components/planner-editing";
import { moveMealAction } from "@/app/planner/actions";

// Meal types that get their own section header. "side" is intentionally
// omitted — sides render nested under their parent main meal, unless orphaned.
export const MAIN_SECTION_ORDER = [
  "breakfast",
  "lunch",
  "dinner",
  "dessert",
  "snack",
  "drink",
];

export const SECTION_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  dessert: "Dessert",
  snack: "Snack",
  drink: "Drink",
  side: "Side",
};

// Sun gauge fraction for each meal section, representing how much of the day
// has elapsed by that meal: breakfast = a sliver, dinner = nearly full sun.
export const SECTION_GAUGE: Record<string, number | null> = {
  breakfast: 0.25,
  lunch: 0.5,
  dinner: 0.75,
  dessert: null,
  snack: null,
  drink: null,
  side: null,
};

export type MealWithSides = {
  main: MealPlanEntry;
  sides: MealPlanEntry[];
};

export type DaySection = {
  type: string;
  entries: MealWithSides[];
};

export function groupDayEntries(
  dayEntries: MealPlanEntry[],
  metaMap: Map<string, MealPlanEntryMeta>
): { sections: DaySection[]; orphanSides: MealPlanEntry[] } {
  const mains = dayEntries.filter((e) => e.entryType !== "side");
  const sides = dayEntries.filter((e) => e.entryType === "side");

  const mainIdSet = new Set(mains.map((m) => String(m.id)));
  const sidesByParent = new Map<string, MealPlanEntry[]>();
  const orphanSides: MealPlanEntry[] = [];

  for (const side of sides) {
    const meta = metaMap.get(String(side.id));
    const parentId = meta?.parentEntryId;
    if (parentId && mainIdSet.has(parentId)) {
      const list = sidesByParent.get(parentId) || [];
      list.push(side);
      sidesByParent.set(parentId, list);
    } else {
      orphanSides.push(side);
    }
  }

  const sections: DaySection[] = MAIN_SECTION_ORDER.map<DaySection>((type) => ({
    type,
    entries: mains
      .filter((m) => m.entryType === type)
      .map<MealWithSides>((main) => ({
        main,
        sides: sidesByParent.get(String(main.id)) || [],
      })),
  })).filter((s) => s.entries.length > 0);

  return { sections, orphanSides };
}

export function MealSection({
  section,
  metaMap,
  date,
}: {
  section: DaySection;
  metaMap: Map<string, MealPlanEntryMeta>;
  /** Required so the section can register itself as a drop target. */
  date: string;
}) {
  const { editing, registerZone, unregisterZone } = usePlannerEditing();
  const ref = useRef<HTMLDivElement | null>(null);
  const id = useId();
  const label = SECTION_LABELS[section.type] || section.type;
  const gauge = SECTION_GAUGE[section.type];

  // Register/unregister this cell as a drop target while editing.
  useEffect(() => {
    if (!editing || !ref.current) return;
    const el = ref.current;
    registerZone({ id, el, date, entryType: section.type });
    return () => unregisterZone(id);
  }, [editing, registerZone, unregisterZone, id, date, section.type]);

  return (
    <div
      ref={ref}
      data-meal-drop-zone
      className={css({
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        // Subtle outline so the drop target is discoverable while editing.
        ...(editing
          ? {
              border: "1px dashed",
              borderColor: "neutral.200",
              borderRadius: "6px",
              p: "4px",
            }
          : {}),
      })}
    >
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "6px",
          px: "4px",
          fontSize: "11px",
          fontWeight: "600",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "neutral.400",
        })}
      >
        {gauge !== null && gauge !== undefined && (
          <SunGauge fraction={gauge} size={14} />
        )}
        <span>{label}</span>
      </div>

      <div className={css({ display: "flex", flexDirection: "column", gap: "4px" })}>
        {section.entries.map(({ main, sides }) => (
          <div
            key={main.id}
            className={css({ display: "flex", flexDirection: "column", gap: "4px" })}
          >
            <MealEntry entry={main} metaMap={metaMap} />
            {sides.map((side) => (
              <MealEntry
                key={side.id}
                entry={side}
                metaMap={metaMap}
                isNestedSide
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function MealEntry({
  entry,
  metaMap,
  isNestedSide = false,
}: {
  entry: MealPlanEntry;
  metaMap: Map<string, MealPlanEntryMeta>;
  isNestedSide?: boolean;
}) {
  const { editing, resolveDropAt } = usePlannerEditing();
  const dragControls = useDragControls();
  const [, startTransition] = useTransition();

  const hasRecipe = entry.recipe && entry.recipeId;
  const name = entry.recipe?.name || entry.title || "Untitled";
  const meta = metaMap.get(String(entry.id));
  const servings = meta?.servings ?? null;

  const href = hasRecipe
    ? `/recipes/${entry.recipe!.slug}${servings ? `?servings=${servings}` : ""}`
    : null;

  const inner = (
    <div
      className={css({
        display: "flex",
        gap: "8px",
        alignItems: "center",
        flex: 1,
        minW: 0,
      })}
    >
      <div
        className={css({
          w: "36px",
          h: "36px",
          borderRadius: "6px",
          overflow: "hidden",
          flexShrink: 0,
          position: "relative",
          bg: "neutral.100",
        })}
      >
        {hasRecipe && entry.recipe?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={getRecipeImageUrl(entry.recipeId!)}
            alt=""
            className={css({
              w: "100%",
              h: "100%",
              objectFit: "cover",
            })}
          />
        ) : (
          <RecipePlaceholder name={name} />
        )}
      </div>
      <div className={css({ minW: 0, flex: 1 })}>
        <div
          className={css({
            fontSize: "12px",
            fontWeight: "500",
            color: "neutral.700",
            lineClamp: 2,
          })}
        >
          {name}
        </div>
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            gap: "4px",
            mt: "2px",
            fontSize: "10px",
            color: "neutral.400",
          })}
        >
          <ServingsEditor
            entryId={entry.id}
            initial={servings}
            parentEntryId={meta?.parentEntryId ?? null}
          />
          {entry.entryType === "side" && (
            <span
              className={css({
                display: "inline-flex",
                alignItems: "center",
                px: "4px",
                py: "0",
                fontSize: "9px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                color: "brand.600",
                bg: "brand.50",
                borderRadius: "3px",
              })}
            >
              Side
            </span>
          )}
        </div>
      </div>
    </div>
  );

  // Non-recipe entries are free-text notes (e.g. "leftovers"). Render them
  // with an outline-only style so it's visually obvious they aren't tappable.
  const rowStyle = css({
    display: "flex",
    alignItems: "center",
    gap: "4px",
    p: "6px",
    pl: isNestedSide ? "16px" : "6px",
    borderRadius: "8px",
    bg: href ? "neutral.50" : "transparent",
    border: href ? "none" : "1px dashed",
    borderColor: href ? "transparent" : "neutral.200",
    _hover: !editing && href ? { bg: "neutral.100" } : {},
    transition: "background 0.15s ease",
  });

  if (!editing) {
    return (
      <div className={rowStyle}>
        {href ? (
          <Link href={href} className={css({ flex: 1, minW: 0 })}>
            {inner}
          </Link>
        ) : (
          inner
        )}
      </div>
    );
  }

  // Edit mode: draggable row + delete button. We use a manual drag handle
  // (the grip icon) so taps on the row interior don't accidentally start a
  // drag, and so the delete button stays clickable.
  return (
    <motion.div
      layout
      drag
      dragControls={dragControls}
      dragListener={false}
      dragSnapToOrigin
      dragElastic={0.15}
      whileDrag={{
        scale: 1.04,
        zIndex: 50,
        boxShadow: "0 12px 28px rgba(0,0,0,0.18)",
      }}
      onDragEnd={(_, info) => {
        const target = resolveDropAt(info.point.x, info.point.y);
        if (!target) return;
        if (target.date === entry.date && target.entryType === entry.entryType) {
          return;
        }
        startTransition(() =>
          moveMealAction(entry.id, target.date, target.entryType)
        );
      }}
      className={rowStyle}
      style={{ cursor: "default", touchAction: "none", position: "relative" }}
    >
      <button
        type="button"
        onPointerDown={(e) => dragControls.start(e)}
        aria-label="Drag to move meal"
        className={css({
          flexShrink: 0,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          w: "20px",
          h: "28px",
          color: "neutral.400",
          bg: "transparent",
          border: "none",
          cursor: "grab",
          _active: { cursor: "grabbing" },
          touchAction: "none",
        })}
      >
        <GripIcon />
      </button>
      <div className={css({ flex: 1, minW: 0 })}>{inner}</div>
      <DeleteMealButton entryId={entry.id} />
    </motion.div>
  );
}

function GripIcon() {
  return (
    <svg
      width="12"
      height="16"
      viewBox="0 0 12 16"
      fill="currentColor"
      aria-hidden
    >
      <circle cx="3" cy="3" r="1.4" />
      <circle cx="9" cy="3" r="1.4" />
      <circle cx="3" cy="8" r="1.4" />
      <circle cx="9" cy="8" r="1.4" />
      <circle cx="3" cy="13" r="1.4" />
      <circle cx="9" cy="13" r="1.4" />
    </svg>
  );
}
