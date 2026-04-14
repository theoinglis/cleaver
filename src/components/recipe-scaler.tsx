"use client";

import { useState, useMemo } from "react";
import { css } from "styled-system/css";
import type { RecipeIngredient } from "@/lib/types";

function formatQuantity(qty: number): string {
  if (qty === 0) return "";
  // Common fractions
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
  // Round to 1 decimal if needed
  const rounded = Math.round(qty * 10) / 10;
  return rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1);
}

function scaleIngredient(
  ing: RecipeIngredient,
  scale: number
): string {
  if (ing.disableAmount || !ing.quantity || ing.quantity === 0) {
    return ing.display || ing.originalText || ing.note;
  }

  const scaledQty = ing.quantity * scale;
  const qtyStr = formatQuantity(scaledQty);
  const unit = ing.unit?.name || "";
  const food = ing.food?.name || "";
  const note = ing.note || "";

  // Try to rebuild from parts
  const parts = [qtyStr, unit, food].filter(Boolean).join(" ");
  if (note && food && note !== food) {
    return `${parts}, ${note}`;
  }
  return parts || ing.display || ing.originalText || ing.note;
}

export function RecipeScaler({
  ingredients,
  baseServings,
}: {
  ingredients: RecipeIngredient[];
  baseServings: number;
}) {
  const [servings, setServings] = useState(baseServings);
  const scale = baseServings > 0 ? servings / baseServings : 1;

  const scaledIngredients = useMemo(
    () => ingredients.map((ing) => scaleIngredient(ing, scale)),
    [ingredients, scale]
  );

  return (
    <section>
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: "16px",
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

        {/* Servings adjuster */}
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
              className={css({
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
              })}
            >
              &minus;
            </button>
            <span
              className={css({
                minW: "48px",
                textAlign: "center",
                fontSize: "13px",
                fontWeight: "600",
                color: "neutral.700",
                px: "4px",
                userSelect: "none",
              })}
            >
              {servings}
              <span
                className={css({
                  fontSize: "11px",
                  fontWeight: "400",
                  color: "neutral.400",
                  ml: "2px",
                })}
              >
                {servings === 1 ? "srv" : "srv"}
              </span>
            </span>
            <button
              onClick={() => setServings(servings + 1)}
              className={css({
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
                transition: "all 0.15s",
              })}
            >
              +
            </button>
          </div>
        )}
      </div>

      {scale !== 1 && (
        <p
          className={css({
            fontSize: "12px",
            color: "brand.500",
            fontWeight: "500",
            mb: "12px",
          })}
        >
          Scaled {scale > 1 ? "up" : "down"} from {baseServings} servings ({scale.toFixed(1)}x)
        </p>
      )}

      <ul
        className={css({
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
        })}
      >
        {scaledIngredients.map((text, i) => (
          <li
            key={ingredients[i].referenceId || i}
            className={css({
              py: "10px",
              borderBottom: "1px solid",
              borderColor: "neutral.100",
              fontSize: "15px",
              color: "neutral.700",
              lineHeight: "1.5",
              _first: { pt: "0" },
              _last: { borderBottom: "none" },
            })}
          >
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}
