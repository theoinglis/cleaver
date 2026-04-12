"use client";

import { useTransition } from "react";
import { css } from "styled-system/css";
import { deleteMealAction } from "@/app/planner/actions";

export function DeleteMealButton({ entryId }: { entryId: number }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        startTransition(() => deleteMealAction(entryId));
      }}
      disabled={isPending}
      className={css({
        bg: "transparent",
        border: "none",
        cursor: "pointer",
        fontSize: "12px",
        color: "neutral.300",
        p: "2px",
        lineHeight: 1,
        opacity: isPending ? 0.3 : 1,
        _hover: { color: "red.500" },
        transition: "color 0.15s ease",
        flexShrink: 0,
      })}
      title="Remove meal"
    >
      &times;
    </button>
  );
}
