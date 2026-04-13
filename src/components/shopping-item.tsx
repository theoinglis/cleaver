"use client";

import { useTransition } from "react";
import { css } from "styled-system/css";
import {
  toggleShoppingItem,
  toggleMergedShoppingItems,
} from "@/app/shopping/actions";
import { useRouter } from "next/navigation";

export function ShoppingItem({
  listId,
  itemId,
  sourceIds,
  display,
  checked: initialChecked,
}: {
  listId: string;
  itemId: string;
  sourceIds?: string[];
  display: string;
  checked: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleToggle() {
    startTransition(async () => {
      if (sourceIds && sourceIds.length > 1) {
        await toggleMergedShoppingItems(listId, sourceIds, !initialChecked);
      } else {
        await toggleShoppingItem(listId, itemId, !initialChecked);
      }
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={css({
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        w: "100%",
        textAlign: "left",
        py: "12px",
        px: "4px",
        cursor: "pointer",
        bg: "transparent",
        border: "none",
        borderBottomWidth: "1px",
        borderBottomStyle: "solid",
        borderBottomColor: "neutral.100",
        opacity: isPending ? 0.5 : 1,
        transition: "opacity 0.15s ease",
        _last: { borderBottom: "none" },
      })}
    >
      <div
        className={css({
          w: "22px",
          h: "22px",
          borderRadius: "6px",
          border: "2px solid",
          borderColor: initialChecked ? "brand.500" : "neutral.300",
          bg: initialChecked ? "brand.500" : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          mt: "1px",
          transition: "all 0.15s ease",
        })}
      >
        {initialChecked && (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </div>
      <span
        className={css({
          fontSize: "15px",
          lineHeight: "1.4",
          color: initialChecked ? "neutral.400" : "neutral.700",
          textDecoration: initialChecked ? "line-through" : "none",
        })}
      >
        {display}
      </span>
    </button>
  );
}
