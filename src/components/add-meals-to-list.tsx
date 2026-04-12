"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import { addMealsToShoppingListAction } from "@/app/planner/actions";

interface Props {
  recipeIds: string[];
  shoppingLists: { id: string; name: string }[];
}

export function AddMealsToListButton({ recipeIds, shoppingLists }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [listId, setListId] = useState(shoppingLists[0]?.id || "");

  if (recipeIds.length === 0) return null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "6px",
          px: "14px",
          py: "8px",
          borderRadius: "8px",
          bg: "white",
          border: "1px solid",
          borderColor: "neutral.200",
          fontSize: "14px",
          fontWeight: "500",
          color: "neutral.600",
          cursor: "pointer",
          _hover: { bg: "neutral.50" },
        })}
      >
        <CartIcon /> Add to list
      </button>
    );
  }

  return (
    <div
      className={css({
        display: "flex",
        alignItems: "center",
        gap: "8px",
        flexWrap: "wrap",
      })}
    >
      <select
        value={listId}
        onChange={(e) => setListId(e.target.value)}
        className={css({
          fontSize: "13px",
          px: "10px",
          py: "8px",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "8px",
          bg: "white",
          color: "neutral.700",
        })}
      >
        {shoppingLists.map((list) => (
          <option key={list.id} value={list.id}>
            {list.name}
          </option>
        ))}
      </select>
      <button
        onClick={() => {
          if (!listId) return;
          startTransition(async () => {
            await addMealsToShoppingListAction(listId, recipeIds);
            setOpen(false);
          });
        }}
        disabled={isPending || !listId}
        className={css({
          px: "14px",
          py: "8px",
          borderRadius: "8px",
          bg: "brand.500",
          fontSize: "13px",
          fontWeight: "600",
          color: "white",
          border: "none",
          cursor: "pointer",
          _hover: { bg: "brand.600" },
          _disabled: { opacity: 0.5, cursor: "default" },
        })}
      >
        {isPending
          ? "Adding..."
          : `Add ${recipeIds.length} recipe${recipeIds.length === 1 ? "" : "s"}`}
      </button>
      <button
        onClick={() => setOpen(false)}
        className={css({
          fontSize: "13px",
          px: "10px",
          py: "8px",
          bg: "transparent",
          color: "neutral.500",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "8px",
          cursor: "pointer",
          _hover: { bg: "neutral.50" },
        })}
      >
        Cancel
      </button>
    </div>
  );
}

function CartIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}
