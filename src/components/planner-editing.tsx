"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { css } from "styled-system/css";

/**
 * Shared edit-mode + drag-and-drop state for the meal planner and home
 * dashboard. When `editing` is true, MealEntry rows render as draggable
 * framer-motion handles, and MealSection cells register themselves as drop
 * zones. We resolve drops by hit-testing the registered rectangles.
 */

export type DropTarget = {
  date: string;
  entryType: string;
};

type DropZone = DropTarget & {
  id: string;
  el: HTMLElement;
};

type Ctx = {
  editing: boolean;
  toggle: () => void;
  registerZone: (zone: DropZone) => void;
  unregisterZone: (id: string) => void;
  /** Resolve which drop target sits under the given viewport coordinates. */
  resolveDropAt: (x: number, y: number) => DropTarget | null;
};

const PlannerEditingContext = createContext<Ctx>({
  editing: false,
  toggle: () => {},
  registerZone: () => {},
  unregisterZone: () => {},
  resolveDropAt: () => null,
});

export function PlannerEditingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const zonesRef = useRef(new Map<string, DropZone>());

  const toggle = useCallback(() => setEditing((v) => !v), []);

  const registerZone = useCallback((zone: DropZone) => {
    zonesRef.current.set(zone.id, zone);
  }, []);

  const unregisterZone = useCallback((id: string) => {
    zonesRef.current.delete(id);
  }, []);

  const resolveDropAt = useCallback((x: number, y: number): DropTarget | null => {
    let best: { zone: DropZone; area: number } | null = null;
    for (const zone of zonesRef.current.values()) {
      const r = zone.el.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      // Prefer the smallest matching zone — sections nest inside day cards, so
      // this picks the most specific (meal-type) target over the day fallback.
      const area = r.width * r.height;
      if (!best || area < best.area) best = { zone, area };
    }
    if (!best) return null;
    return { date: best.zone.date, entryType: best.zone.entryType };
  }, []);

  const value = useMemo(
    () => ({ editing, toggle, registerZone, unregisterZone, resolveDropAt }),
    [editing, toggle, registerZone, unregisterZone, resolveDropAt]
  );

  return (
    <PlannerEditingContext.Provider value={value}>
      {children}
    </PlannerEditingContext.Provider>
  );
}

export function usePlannerEditing() {
  return useContext(PlannerEditingContext);
}

/**
 * Pencil-icon toggle for entering/leaving planner edit mode. In edit mode
 * meal rows become draggable and reveal +/× action buttons.
 */
export function PlannerEditToggle({ size = 20 }: { size?: number }) {
  const { editing, toggle } = usePlannerEditing();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={editing ? "Stop editing planner" : "Edit planner"}
      aria-pressed={editing}
      className={css({
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        px: "12px",
        py: "8px",
        borderRadius: "8px",
        bg: editing ? "brand.500" : "white",
        color: editing ? "white" : "neutral.600",
        border: "1px solid",
        borderColor: editing ? "brand.500" : "neutral.200",
        fontSize: "14px",
        fontWeight: "500",
        cursor: "pointer",
        _hover: editing ? { bg: "brand.600" } : { bg: "neutral.50" },
        transition: "background 0.15s, color 0.15s, border-color 0.15s",
      })}
    >
      <PencilIcon size={size} filled={editing} />
      <span>{editing ? "Done" : "Edit"}</span>
    </button>
  );
}

function PencilIcon({ size, filled }: { size: number; filled: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}
