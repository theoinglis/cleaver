"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { css } from "styled-system/css";
import { addMealAction, searchRecipesAction } from "@/app/planner/actions";

const MEAL_TYPES = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "side", label: "Side" },
  { value: "snack", label: "Snack" },
];

export function AddMealButton({ date }: { date: string }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={css({
          w: "100%",
          py: "6px",
          fontSize: "18px",
          color: "neutral.300",
          bg: "transparent",
          border: "1px dashed",
          borderColor: "neutral.200",
          borderRadius: "6px",
          cursor: "pointer",
          _hover: { borderColor: "neutral.400", color: "neutral.500" },
          transition: "all 0.15s ease",
        })}
      >
        +
      </button>
    );
  }

  return <AddMealForm date={date} onClose={() => setOpen(false)} />;
}

function AddMealForm({
  date,
  onClose,
}: {
  date: string;
  onClose: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    { id: string; name: string; slug: string }[]
  >([]);
  const [selectedRecipe, setSelectedRecipe] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [mealType, setMealType] = useState("dinner");
  const [showResults, setShowResults] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      const items = await searchRecipesAction(query);
      setResults(items);
      setShowResults(true);
    }, 300);

    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [query]);

  function handleSubmit() {
    if (!selectedRecipe && !query.trim()) return;

    const formData = new FormData();
    formData.set("date", date);
    formData.set("entryType", mealType);
    if (selectedRecipe) {
      formData.set("recipeId", selectedRecipe.id);
    } else {
      formData.set("title", query.trim());
    }

    startTransition(async () => {
      await addMealAction(formData);
      onClose();
    });
  }

  return (
    <div
      ref={formRef}
      className={css({
        p: "8px",
        bg: "white",
        borderRadius: "8px",
        border: "1px solid",
        borderColor: "brand.200",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      })}
    >
      <select
        value={mealType}
        onChange={(e) => setMealType(e.target.value)}
        className={css({
          fontSize: "12px",
          px: "6px",
          py: "4px",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "6px",
          bg: "white",
          color: "neutral.700",
        })}
      >
        {MEAL_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <div className={css({ position: "relative" })}>
        {selectedRecipe ? (
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "12px",
              bg: "brand.50",
              color: "brand.700",
              px: "8px",
              py: "4px",
              borderRadius: "6px",
            })}
          >
            <span className={css({ flex: 1, lineClamp: 1 })}>
              {selectedRecipe.name}
            </span>
            <button
              onClick={() => {
                setSelectedRecipe(null);
                setQuery("");
              }}
              className={css({
                bg: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                color: "brand.500",
                p: "0",
                lineHeight: 1,
              })}
            >
              &times;
            </button>
          </div>
        ) : (
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setShowResults(true)}
            placeholder="Search recipes..."
            className={css({
              w: "100%",
              fontSize: "12px",
              px: "8px",
              py: "5px",
              border: "1px solid",
              borderColor: "neutral.200",
              borderRadius: "6px",
              _focus: { outline: "none", borderColor: "brand.400" },
            })}
          />
        )}

        {showResults && results.length > 0 && !selectedRecipe && (
          <div
            className={css({
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              mt: "4px",
              bg: "white",
              border: "1px solid",
              borderColor: "neutral.200",
              borderRadius: "8px",
              shadow: "0 4px 12px rgba(0,0,0,0.1)",
              zIndex: 10,
              maxH: "160px",
              overflowY: "auto",
            })}
          >
            {results.map((recipe) => (
              <button
                key={recipe.id}
                onClick={() => {
                  setSelectedRecipe({ id: recipe.id, name: recipe.name });
                  setShowResults(false);
                  setQuery(recipe.name);
                }}
                className={css({
                  display: "block",
                  w: "100%",
                  textAlign: "left",
                  px: "10px",
                  py: "6px",
                  fontSize: "12px",
                  color: "neutral.700",
                  bg: "transparent",
                  border: "none",
                  cursor: "pointer",
                  _hover: { bg: "neutral.50" },
                  borderBottom: "1px solid",
                  borderColor: "neutral.100",
                  _last: { borderBottom: "none" },
                })}
              >
                {recipe.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={css({ display: "flex", gap: "4px" })}>
        <button
          onClick={handleSubmit}
          disabled={isPending || (!selectedRecipe && !query.trim())}
          className={css({
            flex: 1,
            fontSize: "12px",
            fontWeight: "600",
            py: "5px",
            bg: "brand.500",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            _hover: { bg: "brand.600" },
            _disabled: { opacity: 0.5, cursor: "default" },
          })}
        >
          {isPending ? "Adding..." : "Add"}
        </button>
        <button
          onClick={onClose}
          className={css({
            fontSize: "12px",
            px: "8px",
            py: "5px",
            bg: "transparent",
            color: "neutral.500",
            border: "1px solid",
            borderColor: "neutral.200",
            borderRadius: "6px",
            cursor: "pointer",
            _hover: { bg: "neutral.50" },
          })}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
