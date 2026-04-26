"use client";

import { useOptimistic, useTransition } from "react";
import { css } from "styled-system/css";
import { toggleFavouriteAction } from "@/app/recipes/actions";

export function FavouriteButton({
  slug,
  isFavourite: initialFav,
  size = 18,
  className,
}: {
  slug: string;
  isFavourite: boolean;
  size?: number;
  className?: string;
}) {
  // Optimistic toggle so the heart fills/unfills immediately on tap; the
  // server action persists in the background and any failure naturally
  // reverts when the page revalidates.
  const [isFav, setIsFavOptimistic] = useOptimistic(
    initialFav,
    (_, next: boolean) => next
  );
  const [isPending, startTransition] = useTransition();

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const wasFav = isFav;
    startTransition(async () => {
      setIsFavOptimistic(!wasFav);
      await toggleFavouriteAction(slug, wasFav);
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      title={isFav ? "Remove from favourites" : "Add to favourites"}
      className={`${css({
        bg: "transparent",
        border: "none",
        cursor: "pointer",
        p: "4px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.2s ease",
        opacity: isPending ? 0.5 : 1,
        _disabled: { cursor: "default" },
      })} ${className || ""}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={isFav ? "#ef4444" : "none"}
        stroke={isFav ? "#ef4444" : "currentColor"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ transition: "fill 0.2s ease, stroke 0.2s ease" }}
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}
