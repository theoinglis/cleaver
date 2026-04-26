"use client";

import { AddMealButton } from "@/components/add-meal-form";
import { usePlannerEditing } from "@/components/planner-editing";

type ParentEntryOption = {
  id: number;
  label: string;
  entryType: string;
};

/**
 * Thin wrapper around AddMealButton that only renders while planner edit
 * mode is on. Used by the planner day cards and the home dashboard so the
 * "+ Add" button appears alongside the per-row × delete buttons.
 */
export function PlannerDayAddButton({
  date,
  parentOptions = [],
}: {
  date: string;
  parentOptions?: ParentEntryOption[];
}) {
  const { editing } = usePlannerEditing();
  if (!editing) return null;
  return <AddMealButton date={date} parentOptions={parentOptions} />;
}
