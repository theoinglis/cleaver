"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { css } from "styled-system/css";

/**
 * Edit-mode context for the shopping list. While off, item rows render as
 * a tappable checkbox + label only — the qty stepper, edit pencil, and
 * delete button stay hidden so the list reads like a clean checklist.
 * Toggling on reveals all the per-row controls for restructuring the list.
 */

type Ctx = {
  editing: boolean;
  toggle: () => void;
};

const ShoppingEditingContext = createContext<Ctx>({
  editing: false,
  toggle: () => {},
});

export function ShoppingEditingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const toggle = useCallback(() => setEditing((v) => !v), []);
  const value = useMemo(() => ({ editing, toggle }), [editing, toggle]);
  return (
    <ShoppingEditingContext.Provider value={value}>
      {children}
    </ShoppingEditingContext.Provider>
  );
}

export function useShoppingEditing() {
  return useContext(ShoppingEditingContext);
}

export function ShoppingEditToggle({ size = 20 }: { size?: number }) {
  const { editing, toggle } = useShoppingEditing();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={editing ? "Stop editing list" : "Edit list"}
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
