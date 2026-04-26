"use client";

import { useState, useMemo, useEffect, useTransition } from "react";
import { css } from "styled-system/css";
import type { RecipeIngredient } from "@/lib/types";
import {
  addIngredientAction,
  deleteIngredientAction,
} from "@/app/recipes/actions";
import { useRecipeEditing } from "@/components/recipe-editing";

function formatQuantity(qty: number): string {
  if (qty === 0) return "";
  const whole = Math.floor(qty);
  const frac = qty - whole;
  const fractions: [number, string][] = [
    [0.25, "\u00BC"],
    [0.333, "\u2153"],
    [0.5, "\u00BD"],
    [0.667, "\u2154"],
    [0.75, "\u00BE"],
  ];
  for (const [val, sym] of fractions) {
    if (Math.abs(frac - val) < 0.04) {
      return whole > 0 ? `${whole}${sym}` : sym;
    }
  }
  const rounded = Math.round(qty * 10) / 10;
  return rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1);
}

type ScaledParts = {
  foodName: string;
  quantityText: string; // "2", "250 g", "1½ cup", ...
  note: string; // preparation note e.g. "finely chopped"
  originalText: string; // "2 onions, finely chopped"
  hasStructuredDisplay: boolean;
};

function scaleIngredient(
  ing: RecipeIngredient,
  scale: number
): ScaledParts {
  const originalText = ing.display || ing.originalText || ing.note || "";
  const foodName = ing.food?.name || "";
  const unit = ing.unit?.name || "";

  if (ing.disableAmount || !ing.quantity || ing.quantity === 0) {
    return {
      foodName: foodName || originalText,
      quantityText: "",
      note: foodName ? ing.note || "" : "",
      originalText,
      hasStructuredDisplay: !!foodName,
    };
  }

  const scaledQty = ing.quantity * scale;
  const qtyStr = formatQuantity(scaledQty);
  const quantityText = [qtyStr, unit].filter(Boolean).join(" ").trim();

  return {
    foodName: foodName || originalText,
    quantityText,
    note: foodName ? ing.note || "" : "",
    originalText,
    hasStructuredDisplay: !!foodName,
  };
}

export function RecipeScaler({
  slug,
  ingredients,
  baseServings,
  initialServings,
}: {
  slug: string;
  ingredients: RecipeIngredient[];
  baseServings: number;
  /** Optional override, typically from `?servings=N` in the URL. */
  initialServings?: number;
}) {
  const [servings, setServings] = useState(
    initialServings && initialServings > 0 ? initialServings : baseServings
  );
  const [showAllOriginals, setShowAllOriginals] = useState(false);
  const [expanded, setExpanded] = useState<Set<string | number>>(new Set());
  const [newIngredient, setNewIngredient] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { editing } = useRecipeEditing();

  function handleAdd() {
    const text = newIngredient.trim();
    if (!text) return;
    startTransition(async () => {
      await addIngredientAction(slug, text);
      setNewIngredient("");
    });
  }

  function handleDelete(referenceId: string) {
    setPendingDeleteId(referenceId);
    startTransition(async () => {
      await deleteIngredientAction(slug, referenceId);
      setPendingDeleteId(null);
    });
  }

  const scale = baseServings > 0 ? servings / baseServings : 1;

  // Keep the URL in sync with the servings control so reloads / shares preserve it.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (servings === baseServings) {
      url.searchParams.delete("servings");
    } else {
      url.searchParams.set("servings", String(servings));
    }
    window.history.replaceState({}, "", url.toString());
  }, [servings, baseServings]);

  const scaled = useMemo(
    () => ingredients.map((ing) => scaleIngredient(ing, scale)),
    [ingredients, scale]
  );

  const anyExpandable = scaled.some(
    (p) => p.hasStructuredDisplay && p.originalText.trim().length > 0
  );

  return (
    <section>
      {/* Title row: heading + inline "Show originals" link, with the servings
          stepper pushed to the right. */}
      <div
        className={css({
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          mb: "4px",
          flexWrap: "wrap",
          gap: "12px",
        })}
      >
        <div
          className={css({
            display: "flex",
            alignItems: "baseline",
            gap: "12px",
            flexWrap: "wrap",
          })}
        >
          <h2
            className={css({
              fontSize: "20px",
              fontWeight: "700",
              color: "neutral.900",
              letterSpacing: "-0.01em",
            })}
          >
            Ingredients
          </h2>
          {anyExpandable && (
            <button
              type="button"
              onClick={() => setShowAllOriginals((v) => !v)}
              className={css({
                fontSize: "12px",
                color: "neutral.400",
                bg: "transparent",
                border: "none",
                cursor: "pointer",
                fontWeight: "500",
                p: 0,
                _hover: { color: "neutral.600" },
              })}
            >
              {showAllOriginals ? "Hide originals" : "Show originals"}
            </button>
          )}
        </div>

        {baseServings > 0 && (
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "0",
              bg: "neutral.50",
              borderRadius: "8px",
              border: "1px solid",
              borderColor: "neutral.200",
              overflow: "hidden",
            })}
          >
            <button
              onClick={() => setServings(Math.max(1, servings - 1))}
              disabled={servings <= 1}
              className={stepperClass}
            >
              &minus;
            </button>
            <span
              className={css({
                minW: "36px",
                textAlign: "center",
                fontSize: "13px",
                fontWeight: "600",
                color: "neutral.700",
                px: "4px",
                userSelect: "none",
              })}
            >
              {servings}
            </span>
            <button
              onClick={() => setServings(servings + 1)}
              className={stepperClass}
            >
              +
            </button>
          </div>
        )}
      </div>

      {/* Scale indicator (only when scaled) */}
      <div
        className={css({
          fontSize: "11px",
          color: "brand.500",
          fontWeight: "500",
          mb: "10px",
          minH: "16px",
        })}
      >
        {scale !== 1 && (
          <>
            Scaled {scale > 1 ? "up" : "down"} from {baseServings} ({scale.toFixed(1)}×)
          </>
        )}
      </div>

      <ul
        className={css({
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
          bg: "white",
          borderRadius: "10px",
          border: "1px solid",
          borderColor: "neutral.100",
          overflow: "hidden",
          // Reset the browser default ul padding/margin so the rows align
          // flush to the card edges.
          p: 0,
          m: 0,
        })}
      >
        {scaled.map((parts, i) => {
          const key = ingredients[i].referenceId || i;
          const isOpen = showAllOriginals || expanded.has(key);
          const hasOriginal =
            parts.hasStructuredDisplay && parts.originalText.trim().length > 0;

          const referenceId = ingredients[i].referenceId;
          const isDeleting = pendingDeleteId === referenceId;
          return (
            <li
              key={key}
              className={css({
                borderBottom: "1px solid",
                borderColor: "neutral.50",
                _last: { borderBottom: "none" },
                display: "flex",
                alignItems: "stretch",
                opacity: isDeleting ? 0.4 : 1,
                transition: "opacity 0.15s",
              })}
            >
              <button
                type="button"
                onClick={() => {
                  if (!hasOriginal) return;
                  setExpanded((prev) => {
                    const next = new Set(prev);
                    if (next.has(key)) next.delete(key);
                    else next.add(key);
                    return next;
                  });
                }}
                className={css({
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  gap: "0",
                  py: "11px",
                  px: "14px",
                  bg: "transparent",
                  border: "none",
                  textAlign: "left",
                  cursor: hasOriginal ? "pointer" : "default",
                  _hover: hasOriginal ? { bg: "neutral.50" } : {},
                  transition: "background 0.12s ease",
                  minW: 0,
                })}
              >
                <div
                  className={css({
                    display: "flex",
                    alignItems: "baseline",
                    gap: "12px",
                  })}
                >
                  {/* Food name + quantity sit together on the left so the
                      row reads like a shopping-list line ("feta — 200 g").
                      The preparation note stays on the right for easier
                      scanning of "what to do" once you've grabbed the
                      ingredient. */}
                  <div
                    className={css({
                      flex: 1,
                      minW: 0,
                      fontSize: "15px",
                      color: "neutral.700",
                      lineHeight: "1.45",
                      display: "flex",
                      alignItems: "baseline",
                      flexWrap: "wrap",
                      gap: "8px",
                    })}
                  >
                    <span className={css({ fontWeight: "500" })}>
                      {parts.foodName}
                    </span>
                    {parts.quantityText && (
                      <span
                        className={css({
                          fontSize: "13px",
                          fontWeight: "600",
                          color: "neutral.500",
                          fontVariantNumeric: "tabular-nums",
                          letterSpacing: "0.01em",
                        })}
                      >
                        {parts.quantityText}
                      </span>
                    )}
                  </div>
                  {parts.note && (
                    <span
                      className={css({
                        flexShrink: 0,
                        fontSize: "13px",
                        color: "neutral.400",
                        fontWeight: "400",
                        fontStyle: "italic",
                        textAlign: "right",
                        maxW: "50%",
                      })}
                    >
                      {parts.note}
                    </span>
                  )}
                  <span
                    className={css({
                      flexShrink: 0,
                      w: "16px",
                      h: "16px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "neutral.300",
                      transition: "transform 0.18s ease, color 0.12s",
                      visibility: hasOriginal ? "visible" : "hidden",
                    })}
                    style={{
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    <ChevronIcon />
                  </span>
                </div>
                {isOpen && hasOriginal && (
                  <div
                    className={css({
                      mt: "6px",
                      pl: "2px",
                      fontSize: "12px",
                      color: "neutral.400",
                      fontStyle: "italic",
                      lineHeight: "1.5",
                    })}
                  >
                    {parts.originalText}
                  </div>
                )}
              </button>
              {editing && referenceId && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(referenceId);
                  }}
                  disabled={isPending}
                  aria-label="Remove ingredient"
                  className={css({
                    flexShrink: 0,
                    alignSelf: "center",
                    mr: "10px",
                    w: "26px",
                    h: "26px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "16px",
                    lineHeight: 1,
                    color: "#dc2626",
                    bg: "transparent",
                    border: "1px solid",
                    borderColor: "neutral.200",
                    borderRadius: "6px",
                    cursor: "pointer",
                    _hover: { bg: "#fef2f2", borderColor: "#fca5a5" },
                    _disabled: { opacity: 0.4, cursor: "default" },
                  })}
                >
                  &times;
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
          className={css({
            display: "flex",
            gap: "6px",
            mt: "12px",
            pt: "12px",
            borderTop: "1px dashed",
            borderColor: "neutral.200",
          })}
        >
          <input
            type="text"
            value={newIngredient}
            onChange={(e) => setNewIngredient(e.target.value)}
            placeholder="e.g. 2 cloves garlic, minced"
            className={css({
              flex: 1,
              fontSize: "13px",
              px: "10px",
              py: "6px",
              border: "1px solid",
              borderColor: "neutral.200",
              borderRadius: "6px",
              _focus: { outline: "none", borderColor: "brand.400" },
            })}
          />
          <button
            type="submit"
            disabled={isPending || !newIngredient.trim()}
            className={css({
              fontSize: "13px",
              fontWeight: "600",
              px: "12px",
              py: "6px",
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
        </form>
      )}
    </section>
  );
}

function ChevronIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

const stepperClass = css({
  w: "32px",
  h: "32px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  bg: "transparent",
  border: "none",
  cursor: "pointer",
  fontSize: "16px",
  fontWeight: "600",
  color: "neutral.500",
  _hover: { bg: "neutral.100" },
  _disabled: { opacity: 0.3, cursor: "default" },
  transition: "all 0.15s",
});
