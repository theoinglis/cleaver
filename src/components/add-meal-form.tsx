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

type ParentEntryOption = {
  id: number;
  label: string;
  entryType: string;
};

type RecipeResult = {
  id: string;
  name: string;
  slug: string;
  recipeServings: number | null;
  recipeYieldQuantity: number | null;
  recipeYield: string | null;
};

function recipeDefaultServings(r: Pick<RecipeResult, "recipeServings" | "recipeYieldQuantity">): number {
  if (r.recipeServings && r.recipeServings > 0) return r.recipeServings;
  if (r.recipeYieldQuantity && r.recipeYieldQuantity > 0) return r.recipeYieldQuantity;
  return 4;
}

export function AddMealButton({
  date,
  parentOptions = [],
}: {
  date: string;
  parentOptions?: ParentEntryOption[];
}) {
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

  return (
    <AddMealForm
      date={date}
      parentOptions={parentOptions}
      onClose={() => setOpen(false)}
    />
  );
}

function AddMealForm({
  date,
  parentOptions,
  onClose,
}: {
  date: string;
  parentOptions: ParentEntryOption[];
  onClose: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RecipeResult[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeResult | null>(
    null
  );
  const [mealType, setMealType] = useState("dinner");
  const [servings, setServings] = useState<number>(4);
  const [parentEntryId, setParentEntryId] = useState<string>("");
  const [showResults, setShowResults] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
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

  // When the meal type becomes "side", preselect the first available parent (if any)
  useEffect(() => {
    if (mealType === "side" && !parentEntryId && parentOptions.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setParentEntryId(String(parentOptions[0].id));
    }
  }, [mealType, parentEntryId, parentOptions]);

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
    formData.set("servings", String(servings));
    if (mealType === "side" && parentEntryId) {
      formData.set("parentEntryId", parentEntryId);
    }

    startTransition(async () => {
      await addMealAction(formData);
      onClose();
    });
  }

  const isSide = mealType === "side";
  const noParents = isSide && parentOptions.length === 0;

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
        className={selectClass}
      >
        {MEAL_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      {isSide && (
        <select
          value={parentEntryId}
          onChange={(e) => setParentEntryId(e.target.value)}
          disabled={noParents}
          className={selectClass}
        >
          {noParents ? (
            <option value="">Add a main meal first</option>
          ) : (
            parentOptions.map((p) => (
              <option key={p.id} value={p.id}>
                Side for: {p.label}
              </option>
            ))
          )}
        </select>
      )}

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
                  setSelectedRecipe(recipe);
                  setShowResults(false);
                  setQuery(recipe.name);
                  setServings(recipeDefaultServings(recipe));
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

      {/* Servings stepper */}
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "4px",
          fontSize: "11px",
          color: "neutral.500",
        })}
      >
        <span className={css({ flex: 1 })}>Serves</span>
        <button
          type="button"
          onClick={() => setServings(Math.max(1, servings - 1))}
          className={stepperButtonClass}
        >
          &minus;
        </button>
        <span
          className={css({
            minW: "24px",
            textAlign: "center",
            fontSize: "12px",
            fontWeight: "600",
            color: "neutral.700",
          })}
        >
          {servings}
        </span>
        <button
          type="button"
          onClick={() => setServings(servings + 1)}
          className={stepperButtonClass}
        >
          +
        </button>
      </div>

      <div className={css({ display: "flex", gap: "4px" })}>
        <button
          onClick={handleSubmit}
          disabled={
            isPending ||
            (!selectedRecipe && !query.trim()) ||
            noParents
          }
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

const selectClass = css({
  fontSize: "12px",
  px: "6px",
  py: "4px",
  border: "1px solid",
  borderColor: "neutral.200",
  borderRadius: "6px",
  bg: "white",
  color: "neutral.700",
});

const stepperButtonClass = css({
  w: "22px",
  h: "22px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  bg: "neutral.50",
  color: "neutral.600",
  border: "1px solid",
  borderColor: "neutral.200",
  borderRadius: "4px",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: "600",
  _hover: { bg: "neutral.100" },
});
