"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { css } from "styled-system/css";
import {
  formatHM,
  isoToMinutes,
  minutesToIso,
  parseHM,
} from "@/lib/format";
import { updateRecipeMetaAction } from "@/app/recipes/actions";
import { useRecipeEditing } from "@/components/recipe-editing";

type Props = {
  slug: string;
  prepTime: string | null;
  cookTime: string | null;
  totalTime: string | null;
  /** Numeric servings (recipeServings or recipeYieldQuantity, whichever Mealie uses). */
  servings: number;
  /** Free-text fallback (e.g. "4 cookies") when there's no numeric value. */
  servingsLabel: string | null;
};

/**
 * Editable meta bar: Prep / Cook / Total / Servings.
 *
 * - Times use h:mm format. The Total cell auto-fills with prep+cook when
 *   blank but stays user-overridable (some recipes have rest/marinate time).
 * - Servings edits the numeric `recipeServings` field. We don't try to edit
 *   the free-text `recipeYield` here.
 */
export function RecipeMetaBar({
  slug,
  prepTime,
  cookTime,
  totalTime,
  servings,
  servingsLabel,
}: Props) {
  const { editing } = useRecipeEditing();

  return (
    <div
      className={css({
        display: "flex",
        gap: "32px",
        flexWrap: "wrap",
        py: "20px",
        px: "24px",
        mb: "32px",
        bg: "white",
        borderRadius: "12px",
        shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
      })}
    >
      <DurationCell
        label="Prep"
        slug={slug}
        iso={prepTime}
        editing={editing}
        field="prepTime"
      />
      <DurationCell
        label="Cook"
        slug={slug}
        iso={cookTime}
        editing={editing}
        field="cookTime"
      />
      <DurationCell
        label="Total"
        slug={slug}
        iso={totalTime}
        fallbackMinutes={
          (isoToMinutes(prepTime) ?? 0) + (isoToMinutes(cookTime) ?? 0)
        }
        editing={editing}
        field="totalTime"
      />
      <ServingsCell
        slug={slug}
        servings={servings}
        servingsLabel={servingsLabel}
        editing={editing}
      />
    </div>
  );
}

function DurationCell({
  label,
  slug,
  iso,
  fallbackMinutes,
  editing,
  field,
}: {
  label: string;
  slug: string;
  iso: string | null;
  fallbackMinutes?: number;
  editing: boolean;
  field: "prepTime" | "cookTime" | "totalTime";
}) {
  const explicitMins = isoToMinutes(iso);
  const displayMins =
    explicitMins && explicitMins > 0
      ? explicitMins
      : fallbackMinutes && fallbackMinutes > 0
        ? fallbackMinutes
        : 0;
  const displayValue = displayMins > 0 ? formatHM(displayMins) : "";

  const [text, setText] = useState(displayValue);
  const initial = useRef(displayValue);
  const [isPending, startTransition] = useTransition();

  // Keep local edits in sync with upstream when the recipe revalidates.
  useEffect(() => {
    if (displayValue !== initial.current) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setText(displayValue);
      initial.current = displayValue;
    }
  }, [displayValue]);

  function commit() {
    if (text === initial.current) return;
    const mins = parseHM(text);
    const nextIso = minutesToIso(mins);
    startTransition(async () => {
      await updateRecipeMetaAction(slug, { [field]: nextIso });
      initial.current = text;
    });
  }

  if (!editing) {
    return (
      <Cell label={label}>
        <span
          className={css({
            fontSize: "17px",
            fontWeight: "600",
            color: "neutral.800",
            fontVariantNumeric: "tabular-nums",
          })}
        >
          {displayValue || "—"}
        </span>
      </Cell>
    );
  }

  return (
    <Cell label={label}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        placeholder="0:00"
        inputMode="numeric"
        disabled={isPending}
        className={css({
          fontSize: "17px",
          fontWeight: "600",
          color: "neutral.800",
          fontVariantNumeric: "tabular-nums",
          w: "64px",
          px: "6px",
          py: "2px",
          bg: "white",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "6px",
          fontFamily: "inherit",
          _focus: { outline: "none", borderColor: "brand.400" },
          _disabled: { opacity: 0.6 },
        })}
      />
    </Cell>
  );
}

function ServingsCell({
  slug,
  servings,
  servingsLabel,
  editing,
}: {
  slug: string;
  servings: number;
  servingsLabel: string | null;
  editing: boolean;
}) {
  const initialValue = servings > 0 ? String(servings) : "";
  const [text, setText] = useState(initialValue);
  const initial = useRef(initialValue);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (initialValue !== initial.current) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setText(initialValue);
      initial.current = initialValue;
    }
  }, [initialValue]);

  function commit() {
    if (text === initial.current) return;
    const n = parseFloat(text);
    const next = Number.isFinite(n) && n > 0 ? n : null;
    startTransition(async () => {
      await updateRecipeMetaAction(slug, {
        recipeServings: next,
        recipeYieldQuantity: next,
      });
      initial.current = text;
    });
  }

  if (!editing) {
    return (
      <Cell label="Servings">
        <span
          className={css({
            fontSize: "17px",
            fontWeight: "600",
            color: "neutral.800",
          })}
        >
          {servingsLabel || "—"}
        </span>
      </Cell>
    );
  }

  return (
    <Cell label="Servings">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        placeholder="4"
        inputMode="numeric"
        disabled={isPending}
        className={css({
          fontSize: "17px",
          fontWeight: "600",
          color: "neutral.800",
          fontVariantNumeric: "tabular-nums",
          w: "56px",
          px: "6px",
          py: "2px",
          bg: "white",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "6px",
          fontFamily: "inherit",
          _focus: { outline: "none", borderColor: "brand.400" },
          _disabled: { opacity: 0.6 },
        })}
      />
    </Cell>
  );
}

function Cell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div
        className={css({
          fontSize: "11px",
          fontWeight: "600",
          color: "neutral.400",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          mb: "4px",
        })}
      >
        {label}
      </div>
      {children}
    </div>
  );
}
