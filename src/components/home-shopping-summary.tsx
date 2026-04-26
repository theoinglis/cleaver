"use client";

import { useState } from "react";
import { css } from "styled-system/css";

type SummaryItem = {
  id: string;
  /** Pre-parsed display, e.g. "tomato — 3" */
  display: string;
  /** Optional accent dot colour from the Mealie label / category palette. */
  color: string;
};

/**
 * Compact unchecked-items list for the home dashboard. Shows the first
 * `initialCount` items by default; tapping the "+N more items" footer
 * expands the rest in place rather than navigating away.
 */
export function HomeShoppingSummary({
  items,
  initialCount = 5,
}: {
  items: SummaryItem[];
  initialCount?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, initialCount);
  const hidden = items.length - visible.length;

  return (
    <ul
      className={css({
        listStyle: "none",
        display: "flex",
        flexDirection: "column",
        gap: "2px",
        m: 0,
        p: 0,
      })}
    >
      {visible.map((item) => (
        <li
          key={item.id}
          className={css({
            fontSize: "13px",
            color: "neutral.600",
            py: "5px",
            borderBottom: "1px solid",
            borderColor: "neutral.50",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          })}
        >
          <span
            aria-hidden
            style={{ backgroundColor: item.color }}
            className={css({
              w: "6px",
              h: "6px",
              borderRadius: "50%",
              flexShrink: 0,
              boxShadow: "0 0 0 1px rgba(0,0,0,0.05)",
            })}
          />
          <span className={css({ textTransform: "capitalize" })}>
            {item.display}
          </span>
        </li>
      ))}
      {hidden > 0 && (
        <li className={css({ pt: "4px" })}>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className={css({
              fontSize: "12px",
              fontWeight: "500",
              color: "brand.500",
              bg: "transparent",
              border: "none",
              p: "4px 0",
              cursor: "pointer",
              textAlign: "left",
              _hover: { color: "brand.700" },
            })}
          >
            +{hidden} more items
          </button>
        </li>
      )}
      {expanded && items.length > initialCount && (
        <li className={css({ pt: "4px" })}>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className={css({
              fontSize: "12px",
              fontWeight: "500",
              color: "neutral.400",
              bg: "transparent",
              border: "none",
              p: "4px 0",
              cursor: "pointer",
              textAlign: "left",
              _hover: { color: "neutral.600" },
            })}
          >
            Show less
          </button>
        </li>
      )}
    </ul>
  );
}
