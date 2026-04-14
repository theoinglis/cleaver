"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import { setRecipeImageFromUrlAction } from "@/app/recipes/actions";

type State = "idle" | "loading" | "preview" | "saving" | "not-found";

export function ImageSearchButton({
  slug,
  recipeName,
  variant = "overlay",
  size = 32,
}: {
  slug: string;
  recipeName: string;
  variant?: "overlay" | "inline";
  size?: number;
}) {
  const isInline = variant === "inline";
  const [state, setState] = useState<State>("idle");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const iconSize = isInline ? size : Math.round(size * 0.44);
  const spinnerSize = Math.round(size * 0.375);

  async function handleSearch() {
    setState("loading");
    try {
      const res = await fetch(
        `/api/image-search?q=${encodeURIComponent(recipeName)}`
      );
      const data = await res.json();
      if (data.imageUrl) {
        setImageUrl(data.imageUrl);
        setState("preview");
      } else {
        setState("not-found");
        setTimeout(() => setState("idle"), 2000);
      }
    } catch {
      setState("idle");
    }
  }

  function handleAccept() {
    if (!imageUrl) return;
    setState("saving");
    startTransition(async () => {
      await setRecipeImageFromUrlAction(slug, imageUrl);
    });
  }

  function handleReject() {
    setImageUrl(null);
    setState("idle");
  }

  // Shared button style
  const btnStyle = (sz: number) =>
    css({
      w: `${sz}px`,
      h: `${sz}px`,
      borderRadius: "50%",
      bg: isInline ? "transparent" : "rgba(0,0,0,0.5)",
      backdropFilter: isInline ? undefined : "blur(4px)",
      border: "none",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: isInline ? "rgba(255,255,255,0.7)" : "white",
      transition: "all 0.15s",
    });

  // Preview state — accept/reject
  if (state === "preview" && imageUrl) {
    if (isInline) {
      // Inline: show accept/reject buttons in the flex row
      return (
        <div className={css({ display: "flex", alignItems: "center", gap: "4px" })}>
          <button
            onClick={handleReject}
            className={css({
              w: `${size}px`,
              h: `${size}px`,
              borderRadius: "50%",
              bg: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "rgba(255,255,255,0.7)",
              _hover: { color: "rgba(239,68,68,1)" },
              transition: "all 0.15s",
            })}
            title="Reject image"
          >
            <svg
              width={iconSize}
              height={iconSize}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <button
            onClick={handleAccept}
            disabled={isPending}
            className={css({
              w: `${size}px`,
              h: `${size}px`,
              borderRadius: "50%",
              bg: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "rgba(255,255,255,0.7)",
              _hover: { color: "rgba(34,197,94,1)" },
              _disabled: { opacity: 0.5, cursor: "default" },
              transition: "all 0.15s",
            })}
            title="Accept image"
          >
            {isPending ? (
              <Spinner size={spinnerSize} />
            ) : (
              <svg
                width={iconSize}
                height={iconSize}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </button>
        </div>
      );
    }

    // Overlay: full image preview with accept/reject
    return (
      <div
        className={css({
          position: "absolute",
          inset: 0,
          zIndex: 3,
          overflow: "hidden",
        })}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt="Suggested image"
          className={css({
            position: "absolute",
            inset: 0,
            w: "100%",
            h: "100%",
            objectFit: "cover",
          })}
        />
        <div
          className={css({
            position: "absolute",
            inset: 0,
            bg: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 50%)",
          })}
        />
        <div
          className={css({
            position: "absolute",
            bottom: "10px",
            right: "10px",
            display: "flex",
            gap: "6px",
            zIndex: 4,
          })}
        >
          <button
            onClick={handleReject}
            className={css({
              w: `${size}px`,
              h: `${size}px`,
              borderRadius: "50%",
              bg: "rgba(0,0,0,0.5)",
              backdropFilter: "blur(4px)",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              _hover: { bg: "rgba(220,38,38,0.7)" },
              transition: "all 0.15s",
            })}
            title="Reject image"
          >
            <svg
              width={iconSize}
              height={iconSize}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <button
            onClick={handleAccept}
            disabled={isPending}
            className={css({
              w: `${size}px`,
              h: `${size}px`,
              borderRadius: "50%",
              bg: "rgba(0,0,0,0.5)",
              backdropFilter: "blur(4px)",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              _hover: { bg: "rgba(22,163,74,0.7)" },
              _disabled: { opacity: 0.5, cursor: "default" },
              transition: "all 0.15s",
            })}
            title="Accept image"
          >
            {isPending ? (
              <Spinner size={spinnerSize} />
            ) : (
              <svg
                width={iconSize}
                height={iconSize}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </button>
        </div>
      </div>
    );
  }

  // Saving state
  if (state === "saving") {
    if (isInline) {
      return (
        <div
          className={css({
            w: `${size}px`,
            h: `${size}px`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          })}
        >
          <Spinner size={spinnerSize} />
        </div>
      );
    }
    return (
      <div
        className={css({
          position: "absolute",
          top: "10px",
          left: "10px",
          zIndex: 3,
        })}
      >
        <div
          className={css({
            w: `${size}px`,
            h: `${size}px`,
            borderRadius: "50%",
            bg: "rgba(0,0,0,0.4)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          })}
        >
          <Spinner size={spinnerSize} />
        </div>
      </div>
    );
  }

  // Idle / loading / not-found — search button
  const searchButton = (
    <button
      onClick={handleSearch}
      disabled={state === "loading"}
      className={css({
        w: `${size}px`,
        h: `${size}px`,
        borderRadius: "50%",
        bg: isInline ? "transparent" : "rgba(255,255,255,0.2)",
        backdropFilter: isInline ? undefined : "blur(4px)",
        border: "none",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "rgba(255,255,255,0.7)",
        _hover: isInline
          ? { color: "white" }
          : { bg: "rgba(255,255,255,0.35)", color: "white" },
        _disabled: { cursor: "default" },
        transition: "all 0.15s",
      })}
      title={state === "not-found" ? "No image found" : "Search for an image"}
    >
      {state === "loading" ? (
        <Spinner size={spinnerSize} />
      ) : state === "not-found" ? (
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      ) : (
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      )}
    </button>
  );

  if (isInline) {
    return searchButton;
  }

  return (
    <div
      className={css({
        position: "absolute",
        top: "10px",
        left: "10px",
        zIndex: 3,
      })}
    >
      {searchButton}
    </div>
  );
}

function Spinner({ size }: { size: number }) {
  return (
    <div
      className={css({
        w: `${size}px`,
        h: `${size}px`,
        border: "2px solid rgba(255,255,255,0.3)",
        borderTopColor: "white",
        borderRadius: "50%",
        animation: "spin 0.6s linear infinite",
      })}
    />
  );
}
