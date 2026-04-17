"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import { updateServingsAction } from "@/app/planner/actions";

/**
 * Inline servings editor shown on planner cards.
 * Renders as "serves N" text by default; tap to reveal a stepper, blur/submit persists.
 */
export function ServingsEditor({
  entryId,
  initial,
  parentEntryId,
}: {
  entryId: number;
  initial: number | null;
  parentEntryId?: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState<number>(initial ?? 4);
  const [isPending, startTransition] = useTransition();

  function commit(next: number) {
    if (next === initial) {
      setEditing(false);
      return;
    }
    startTransition(async () => {
      await updateServingsAction(entryId, next, parentEntryId ?? null);
      setEditing(false);
    });
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setEditing(true);
        }}
        className={css({
          fontSize: "10px",
          color: "neutral.400",
          bg: "transparent",
          border: "none",
          cursor: "pointer",
          p: 0,
          _hover: { color: "neutral.600" },
        })}
      >
        {initial
          ? `serves ${Number.isInteger(initial) ? initial : initial.toFixed(1)}`
          : "set servings"}
      </button>
    );
  }

  return (
    <div
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      className={css({
        display: "inline-flex",
        alignItems: "center",
        gap: "2px",
        bg: "white",
        border: "1px solid",
        borderColor: "brand.200",
        borderRadius: "4px",
        overflow: "hidden",
      })}
    >
      <button
        type="button"
        onClick={() => setValue(Math.max(1, value - 1))}
        disabled={isPending || value <= 1}
        className={btnClass}
      >
        &minus;
      </button>
      <span
        className={css({
          minW: "18px",
          textAlign: "center",
          fontSize: "11px",
          fontWeight: "600",
          color: "neutral.700",
          px: "2px",
        })}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => setValue(value + 1)}
        disabled={isPending}
        className={btnClass}
      >
        +
      </button>
      <button
        type="button"
        onClick={() => commit(value)}
        disabled={isPending}
        className={css({
          fontSize: "10px",
          fontWeight: "600",
          color: "brand.600",
          bg: "brand.50",
          border: "none",
          cursor: "pointer",
          px: "4px",
          py: "2px",
          _hover: { bg: "brand.100" },
          _disabled: { opacity: 0.5 },
        })}
      >
        {isPending ? "..." : "ok"}
      </button>
    </div>
  );
}

const btnClass = css({
  w: "16px",
  h: "18px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  bg: "transparent",
  color: "neutral.500",
  border: "none",
  cursor: "pointer",
  fontSize: "11px",
  fontWeight: "600",
  _hover: { bg: "neutral.100" },
  _disabled: { opacity: 0.3, cursor: "default" },
});
