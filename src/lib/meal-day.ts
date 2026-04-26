import { MealPlanEntry } from "@/lib/types";
import type { MealPlanEntryMeta } from "@/lib/db/schema";

/**
 * Pure helpers and constants shared by the meal-planner UI. Kept out of the
 * client component module (`src/components/meal-day.tsx`) so server
 * components on the planner and home pages can import them — Next won't let
 * you call functions from a "use client" module on the server.
 */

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
