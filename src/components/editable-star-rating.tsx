"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import { setRecipeRatingAction } from "@/app/recipes/actions";

export function EditableStarRating({
  slug,
  rating: initialRating,
  size = 20,
}: {
  slug: string;
  rating: number | null;
  size?: number;
}) {
  const [rating, setRating] = useState(initialRating || 0);
  const [hover, setHover] = useState(0);
  const [isPending, startTransition] = useTransition();

  function handleClick(value: number) {
    // Allow toggling off by clicking the same star
    const newRating = value === rating ? 0 : value;
    setRating(newRating);
    startTransition(async () => {
      await setRecipeRatingAction(slug, newRating);
    });
  }

  const displayValue = hover || rating;

  return (
    <div
      className={css({
        display: "inline-flex",
        alignItems: "center",
        gap: "2px",
        opacity: isPending ? 0.6 : 1,
        transition: "opacity 0.15s ease",
      })}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => handleClick(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          disabled={isPending}
          className={css({
            bg: "transparent",
            border: "none",
            cursor: "pointer",
            p: "2px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "transform 0.1s ease",
            _hover: { transform: "scale(1.2)" },
          })}
          title={`Rate ${star} star${star > 1 ? "s" : ""}`}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={star <= displayValue ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={css({
              color: star <= displayValue ? "amber.400" : "rgba(255,255,255,0.5)",
              transition: "color 0.1s ease",
            })}
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </button>
      ))}
    </div>
  );
}
