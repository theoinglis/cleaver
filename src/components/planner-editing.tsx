"use client";

import {
  createContext,
  startTransition as reactStartTransition,
  useCallback,
  useContext,
  useMemo,
  useOptimistic,
  useRef,
  useState,
} from "react";
import { css } from "styled-system/css";
import { MealPlanEntry } from "@/lib/types";

/**
 * Shared edit-mode + drag-and-drop + optimistic-state store for the meal
 * planner and the home dashboard. While `editing` is true:
 *   - meal rows render as draggable framer-motion handles
 *   - meal-section cells register themselves as drop targets
 *   - meal rows additionally register themselves so we can resolve "drop
 *     above this row vs. below this row" within a section
 *   - moves apply optimistically to the rendered entries, then the server
 *     action persists the change in the background
 */

export type DropTarget = {
  date: string;
  entryType: string;
  /**
   * Where within the section to insert. `null` means "append at the end".
   * Otherwise it's the id of the entry the moved row should sit *before*.
   */
  beforeId: number | null;
};

type Zone = {
  id: string;
  el: HTMLElement;
  date: string;
  entryType: string;
};

type Row = {
  id: string;
  el: HTMLElement;
  entryId: number;
  date: string;
  entryType: string;
};

type Move = {
  id: number;
  date: string;
  entryType: string;
  beforeId: number | null;
};

type Ctx = {
  editing: boolean;
  toggle: () => void;
  /** Live (optimistic) entries — what the UI should render. */
  entries: MealPlanEntry[];
  /**
   * Apply a move to the optimistic entries. Must be called inside a
   * transition (e.g. `startTransition`); useOptimistic only persists the
   * change for the lifetime of that transition.
   */
  applyMove: (move: Move) => void;
  registerZone: (zone: Zone) => void;
  unregisterZone: (id: string) => void;
  registerRow: (row: Row) => void;
  unregisterRow: (id: string) => void;
  /** Hit-test the current pointer against zones + rows. */
  resolveDropAt: (x: number, y: number) => DropTarget | null;
  /** Currently-hovered drop target (or null). Read by MealSection for highlight. */
  hover: DropTarget | null;
  setHover: (target: DropTarget | null) => void;
};

const PlannerEditingContext = createContext<Ctx>({
  editing: false,
  toggle: () => {},
  entries: [],
  applyMove: () => {},
  registerZone: () => {},
  unregisterZone: () => {},
  registerRow: () => {},
  unregisterRow: () => {},
  resolveDropAt: () => null,
  hover: null,
  setHover: () => {},
});

function moveReducer(state: MealPlanEntry[], move: Move): MealPlanEntry[] {
  const moved = state.find((e) => e.id === move.id);
  if (!moved) return state;
  const updated: MealPlanEntry = {
    ...moved,
    date: move.date,
    entryType: move.entryType,
  };
  const without = state.filter((e) => e.id !== move.id);

  // Find insertion index. If `beforeId` is given and present, insert just
  // before it. Otherwise append after the last entry that already lives in
  // the target section so the moved row joins the back of that group.
  if (move.beforeId != null) {
    const idx = without.findIndex((e) => e.id === move.beforeId);
    if (idx !== -1) {
      return [...without.slice(0, idx), updated, ...without.slice(idx)];
    }
  }
  let lastIdx = -1;
  for (let i = 0; i < without.length; i++) {
    if (
      without[i].date === move.date &&
      without[i].entryType === move.entryType
    ) {
      lastIdx = i;
    }
  }
  const insertIdx = lastIdx === -1 ? without.length : lastIdx + 1;
  return [...without.slice(0, insertIdx), updated, ...without.slice(insertIdx)];
}

export function PlannerEditingProvider({
  initialEntries,
  children,
}: {
  initialEntries: MealPlanEntry[];
  children: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const zonesRef = useRef(new Map<string, Zone>());
  const rowsRef = useRef(new Map<string, Row>());
  const [hover, setHover] = useState<DropTarget | null>(null);

  const [entries, applyMove] = useOptimistic(initialEntries, moveReducer);

  const toggle = useCallback(() => setEditing((v) => !v), []);

  const registerZone = useCallback((zone: Zone) => {
    zonesRef.current.set(zone.id, zone);
  }, []);
  const unregisterZone = useCallback((id: string) => {
    zonesRef.current.delete(id);
  }, []);
  const registerRow = useCallback((row: Row) => {
    rowsRef.current.set(row.id, row);
  }, []);
  const unregisterRow = useCallback((id: string) => {
    rowsRef.current.delete(id);
  }, []);

  const resolveDropAt = useCallback(
    (x: number, y: number): DropTarget | null => {
      // 1. Find the deepest section zone under the pointer. Sections nest
      //    inside day cards, so the smallest matching rect wins.
      let bestZone: { zone: Zone; area: number } | null = null;
      for (const zone of zonesRef.current.values()) {
        const r = zone.el.getBoundingClientRect();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
        const area = r.width * r.height;
        if (!bestZone || area < bestZone.area) bestZone = { zone, area };
      }
      if (!bestZone) return null;
      const { date, entryType } = bestZone.zone;

      // 2. Within that section, see if we're over a row. Top half = drop
      //    above, bottom half = drop below.
      let hoveredRow: Row | null = null;
      for (const row of rowsRef.current.values()) {
        if (row.date !== date || row.entryType !== entryType) continue;
        const r = row.el.getBoundingClientRect();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
        hoveredRow = row;
        break;
      }
      if (!hoveredRow) return { date, entryType, beforeId: null };

      const r = hoveredRow.el.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      if (y < mid) {
        return { date, entryType, beforeId: hoveredRow.entryId };
      }
      // Drop below — find the next row in this section, if any.
      const sectionRows = Array.from(rowsRef.current.values())
        .filter((row) => row.date === date && row.entryType === entryType)
        .sort((a, b) => {
          const ra = a.el.getBoundingClientRect();
          const rb = b.el.getBoundingClientRect();
          return ra.top - rb.top;
        });
      const idx = sectionRows.findIndex((row) => row.id === hoveredRow!.id);
      const next = idx >= 0 ? sectionRows[idx + 1] : null;
      return {
        date,
        entryType,
        beforeId: next ? next.entryId : null,
      };
    },
    []
  );

  const value = useMemo<Ctx>(
    () => ({
      editing,
      toggle,
      entries,
      applyMove,
      registerZone,
      unregisterZone,
      registerRow,
      unregisterRow,
      resolveDropAt,
      hover,
      setHover,
    }),
    [
      editing,
      toggle,
      entries,
      applyMove,
      registerZone,
      unregisterZone,
      registerRow,
      unregisterRow,
      resolveDropAt,
      hover,
    ]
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

/** Re-export so meal-day.tsx doesn't have to import startTransition itself. */
export const startTransition = reactStartTransition;

/**
 * Pencil-icon toggle for entering/leaving planner edit mode.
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
