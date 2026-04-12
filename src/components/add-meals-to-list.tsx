"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import { addMealsToShoppingListAction } from "@/app/planner/actions";

interface Props {
  recipes: { id: string; name: string }[];
  shoppingLists: { id: string; name: string }[];
}

export function AddMealsToListButton({ recipes, shoppingLists }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [listId, setListId] = useState(shoppingLists[0]?.id || "");
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(recipes.map((r) => r.id))
  );

  if (recipes.length === 0) return null;

  function toggleRecipe(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const selectedCount = selected.size;

  return (
    <div className={css({ position: "relative" })}>
      <button
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            setSelected(new Set(recipes.map((r) => r.id)));
            setOpen(true);
          }
        }}
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "6px",
          px: "14px",
          py: "8px",
          borderRadius: "8px",
          bg: open ? "neutral.100" : "white",
          border: "1px solid",
          borderColor: open ? "neutral.300" : "neutral.200",
          fontSize: "14px",
          fontWeight: "500",
          color: "neutral.600",
          cursor: "pointer",
          _hover: { bg: "neutral.50" },
        })}
      >
        <CartIcon /> Add to list
      </button>

      {!open ? null : (
      <div
        className={css({
          position: "absolute",
          top: "100%",
          right: 0,
          mt: "8px",
          bg: "white",
          border: "1px solid",
          borderColor: "neutral.300",
          borderRadius: "12px",
          shadow: "0 8px 24px rgba(0,0,0,0.15)",
          p: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          w: "340px",
          zIndex: 20,
        })}
      >
      <div
        className={css({
          fontSize: "14px",
          fontWeight: "600",
          color: "neutral.700",
        })}
      >
        Select recipes to add
      </div>

      {/* Recipe checkboxes */}
      <div
        className={css({
          display: "flex",
          flexDirection: "column",
          gap: "4px",
          maxH: "200px",
          overflowY: "auto",
        })}
      >
        {recipes.map((recipe) => (
          <label
            key={recipe.id}
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "8px",
              px: "8px",
              py: "6px",
              borderRadius: "6px",
              cursor: "pointer",
              _hover: { bg: "neutral.50" },
              fontSize: "13px",
              color: "neutral.700",
            })}
          >
            <input
              type="checkbox"
              checked={selected.has(recipe.id)}
              onChange={() => toggleRecipe(recipe.id)}
              className={css({
                accentColor: "var(--colors-brand-500)",
              })}
            />
            {recipe.name}
          </label>
        ))}
      </div>

      {/* List picker + actions */}
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flexWrap: "wrap",
          pt: "4px",
          borderTop: "1px solid",
          borderColor: "neutral.100",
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
            flex: 1,
            minW: 0,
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
            if (!listId || selectedCount === 0) return;
            startTransition(async () => {
              await addMealsToShoppingListAction(listId, [...selected]);
              setOpen(false);
            });
          }}
          disabled={isPending || !listId || selectedCount === 0}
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
            whiteSpace: "nowrap",
          })}
        >
          {isPending
            ? "Adding..."
            : `Add ${selectedCount} recipe${selectedCount === 1 ? "" : "s"}`}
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
    </div>
      )}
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
