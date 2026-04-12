"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import { addMealAction } from "@/app/planner/actions";
import { addRecipeToListAction } from "@/app/shopping/actions";

const MEAL_TYPES = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "side", label: "Side" },
  { value: "snack", label: "Snack" },
];

interface RecipeActionsProps {
  recipeId: string;
  shoppingLists: { id: string; name: string }[];
}

export function RecipeActions({ recipeId, shoppingLists }: RecipeActionsProps) {
  return (
    <div
      className={css({
        display: "flex",
        gap: "8px",
        flexWrap: "wrap",
        mt: "24px",
        mb: "8px",
      })}
    >
      <AddToMealPlan recipeId={recipeId} />
      <AddToShoppingList recipeId={recipeId} shoppingLists={shoppingLists} />
    </div>
  );
}

function AddToMealPlan({ recipeId }: { recipeId: string }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [mealType, setMealType] = useState("dinner");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <span
        className={css({
          fontSize: "13px",
          color: "green.600",
          fontWeight: "500",
          px: "14px",
          py: "8px",
        })}
      >
        Added to planner!
      </span>
    );
  }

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
          bg: "brand.500",
          fontSize: "14px",
          fontWeight: "600",
          color: "white",
          border: "none",
          cursor: "pointer",
          _hover: { bg: "brand.600" },
        })}
      >
        + Add to planner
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
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className={css({
          fontSize: "13px",
          px: "10px",
          py: "7px",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "8px",
        })}
      />
      <select
        value={mealType}
        onChange={(e) => setMealType(e.target.value)}
        className={css({
          fontSize: "13px",
          px: "10px",
          py: "8px",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "8px",
          bg: "white",
        })}
      >
        {MEAL_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      <button
        onClick={() => {
          const formData = new FormData();
          formData.set("date", date);
          formData.set("entryType", mealType);
          formData.set("recipeId", recipeId);
          startTransition(async () => {
            await addMealAction(formData);
            setDone(true);
            setOpen(false);
          });
        }}
        disabled={isPending}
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
          _disabled: { opacity: 0.5 },
        })}
      >
        {isPending ? "Adding..." : "Add"}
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

function AddToShoppingList({
  recipeId,
  shoppingLists,
}: {
  recipeId: string;
  shoppingLists: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [listId, setListId] = useState(shoppingLists[0]?.id || "");
  const [done, setDone] = useState(false);

  if (shoppingLists.length === 0) return null;

  if (done) {
    return (
      <span
        className={css({
          fontSize: "13px",
          color: "green.600",
          fontWeight: "500",
          px: "14px",
          py: "8px",
        })}
      >
        Added to list!
      </span>
    );
  }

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
          fontWeight: "600",
          color: "neutral.600",
          cursor: "pointer",
          _hover: { bg: "neutral.50" },
        })}
      >
        + Add to shopping list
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
            await addRecipeToListAction(listId, recipeId);
            setDone(true);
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
          _disabled: { opacity: 0.5 },
        })}
      >
        {isPending ? "Adding..." : "Add"}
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
