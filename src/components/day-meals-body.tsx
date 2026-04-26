"use client";

import { useMemo } from "react";
import { css } from "styled-system/css";
import type { MealPlanEntryMeta } from "@/lib/db/schema";
import { groupDayEntries, MAIN_SECTION_ORDER } from "@/lib/meal-day";
import { MealSection } from "@/components/meal-day";
import { PlannerDayAddButton } from "@/components/planner-day-add-button";
import { usePlannerEditing } from "@/components/planner-editing";

/**
 * Renders the body of one day in the planner / dashboard. Pulls entries
 * live from the planner-editing context (so optimistic moves show up
 * immediately) and renders all six main meal types as drop targets while
 * editing — even the empty ones — so meals can be dragged onto a slot
 * that doesn't yet have anything in it.
 */
export function DayMealsBody({
  date,
  metaMap,
  emptyMessage = "No meals planned",
}: {
  date: string;
  metaMap: Map<string, MealPlanEntryMeta>;
  /** Shown when there are no entries for this day and edit mode is off. */
  emptyMessage?: string;
}) {
  const { editing, entries } = usePlannerEditing();

  const dayEntries = useMemo(
    () => entries.filter((e) => e.date === date),
    [entries, date]
  );

  const { sections, orphanSides } = useMemo(
    () => groupDayEntries(dayEntries, metaMap),
    [dayEntries, metaMap]
  );

  // Edit mode: render every main section type so empty slots are still
  // drop targets. View mode: only sections that already have entries.
  const sectionsToRender = useMemo(() => {
    if (!editing) return sections;
    const byType = new Map(sections.map((s) => [s.type, s]));
    return MAIN_SECTION_ORDER.map(
      (type) => byType.get(type) || { type, entries: [] }
    );
  }, [editing, sections]);

  const parentOptions = useMemo(
    () =>
      dayEntries
        .filter((e) => e.entryType !== "side")
        .map((e) => ({
          id: e.id,
          entryType: e.entryType,
          label: e.recipe?.name || e.title || "Untitled",
        })),
    [dayEntries]
  );

  const isCompletelyEmpty =
    !editing && sections.length === 0 && orphanSides.length === 0;

  if (isCompletelyEmpty) {
    return (
      <p
        className={css({
          fontSize: "14px",
          color: "neutral.400",
          fontStyle: "italic",
          py: "8px",
          textAlign: "center",
        })}
      >
        {emptyMessage}
      </p>
    );
  }

  return (
    <>
      {sectionsToRender.map((section) => (
        <MealSection
          key={section.type}
          section={section}
          metaMap={metaMap}
          date={date}
          showWhenEmpty={editing}
        />
      ))}
      {orphanSides.length > 0 && (
        <MealSection
          section={{
            type: "side",
            entries: orphanSides.map((s) => ({ main: s, sides: [] })),
          }}
          metaMap={metaMap}
          date={date}
        />
      )}
      <PlannerDayAddButton date={date} parentOptions={parentOptions} />
    </>
  );
}
