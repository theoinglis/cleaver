"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { css } from "styled-system/css";

type Ctx = {
  editing: boolean;
  toggle: () => void;
};

const RecipeEditingContext = createContext<Ctx>({
  editing: false,
  toggle: () => {},
});

export function RecipeEditingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const toggle = useCallback(() => setEditing((v) => !v), []);
  const value = useMemo(() => ({ editing, toggle }), [editing, toggle]);
  return (
    <RecipeEditingContext.Provider value={value}>
      {children}
    </RecipeEditingContext.Provider>
  );
}

export function useRecipeEditing() {
  return useContext(RecipeEditingContext);
}

/**
 * Pencil-icon toggle for entering/leaving recipe edit mode. Sits next to the
 * favourite heart on the recipe page.
 */
export function RecipeEditToggle({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const { editing, toggle } = useRecipeEditing();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={editing ? "Stop editing recipe" : "Edit recipe"}
      aria-pressed={editing}
      className={
        className ||
        css({
          color: "rgba(255,255,255,0.7)",
          bg: "transparent",
          border: "none",
          cursor: "pointer",
          p: "2px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          _hover: { color: "white" },
          transition: "color 0.15s",
        })
      }
      style={editing ? { color: "white" } : undefined}
    >
      <PencilIcon size={size} filled={editing} />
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
