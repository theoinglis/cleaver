"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useTransition } from "react";
import { motion, useDragControls } from "framer-motion";
import { css } from "styled-system/css";
import { getRecipeImageUrl } from "@/lib/mealie";
import { MealPlanEntry } from "@/lib/types";
import type { MealPlanEntryMeta } from "@/lib/db/schema";
import { SECTION_LABELS, SECTION_GAUGE, type DaySection } from "@/lib/meal-day";
import { RecipePlaceholder } from "@/components/recipe-placeholder";
import { SunGauge } from "@/components/sun-gauge";
import { ServingsEditor } from "@/components/servings-editor";
import { DeleteMealButton } from "@/components/delete-meal-button";
import { usePlannerEditing } from "@/components/planner-editing";
import { moveMealAction } from "@/app/planner/actions";

export function MealSection({
  section,
  metaMap,
  date,
  /** When true, render the heading + a placeholder even if there are no
   *  entries — used in edit mode so empty meal slots are still drop targets. */
  showWhenEmpty = false,
}: {
  section: DaySection;
  metaMap: Map<string, MealPlanEntryMeta>;
  date: string;
  showWhenEmpty?: boolean;
}) {
  const { editing, registerZone, unregisterZone, hover } = usePlannerEditing();
  const ref = useRef<HTMLDivElement | null>(null);
  const id = useId();
  const label = SECTION_LABELS[section.type] || section.type;
  const gauge = SECTION_GAUGE[section.type];

  // Register/unregister this cell as a drop target while editing.
  useEffect(() => {
    if (!editing || !ref.current) return;
    const el = ref.current;
    registerZone({ id, el, date, entryType: section.type });
    return () => unregisterZone(id);
  }, [editing, registerZone, unregisterZone, id, date, section.type]);

  const isEmpty = section.entries.length === 0;
  if (isEmpty && !showWhenEmpty) return null;

  const isActiveHover =
    hover != null &&
    hover.date === date &&
    hover.entryType === section.type;
  // Show a "drop at end" indicator only when the hover resolved to no
  // beforeId — i.e. the row would be appended after everything else.
  const showEndIndicator = isActiveHover && hover!.beforeId == null && !isEmpty;

  return (
    <div
      ref={ref}
      data-meal-drop-zone
      className={css({
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        ...(editing
          ? {
              border: "1px dashed",
              borderColor: isActiveHover ? "brand.400" : "neutral.200",
              bg: isActiveHover ? "brand.50" : "transparent",
              borderRadius: "6px",
              p: "4px",
              transition: "border-color 0.12s, background 0.12s",
            }
          : {}),
      })}
    >
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "6px",
          px: "4px",
          fontSize: "11px",
          fontWeight: "600",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "neutral.400",
        })}
      >
        {gauge !== null && gauge !== undefined && (
          <SunGauge fraction={gauge} size={14} />
        )}
        <span>{label}</span>
      </div>

      {isEmpty ? (
        <div
          className={css({
            fontSize: "11px",
            color: isActiveHover ? "brand.500" : "neutral.300",
            fontStyle: "italic",
            px: "8px",
            py: "10px",
            textAlign: "center",
            transition: "color 0.12s",
          })}
        >
          {isActiveHover ? "Drop here" : "—"}
        </div>
      ) : (
        <div
          className={css({ display: "flex", flexDirection: "column", gap: "4px" })}
        >
          {section.entries.map(({ main, sides }) => (
            <div
              key={main.id}
              className={css({
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              })}
            >
              <MealEntry
                entry={main}
                metaMap={metaMap}
                isHoveredBefore={
                  isActiveHover && hover!.beforeId === main.id
                }
              />
              {sides.map((side) => (
                <MealEntry
                  key={side.id}
                  entry={side}
                  metaMap={metaMap}
                  isNestedSide
                  isHoveredBefore={
                    isActiveHover && hover!.beforeId === side.id
                  }
                />
              ))}
            </div>
          ))}
          {showEndIndicator && <DropIndicator />}
        </div>
      )}
    </div>
  );
}

function DropIndicator() {
  return (
    <div
      aria-hidden
      className={css({
        h: "2px",
        bg: "brand.500",
        borderRadius: "2px",
        my: "1px",
        boxShadow: "0 0 6px rgba(184,112,80,0.45)",
      })}
    />
  );
}

export function MealEntry({
  entry,
  metaMap,
  isNestedSide = false,
  isHoveredBefore = false,
}: {
  entry: MealPlanEntry;
  metaMap: Map<string, MealPlanEntryMeta>;
  isNestedSide?: boolean;
  isHoveredBefore?: boolean;
}) {
  const {
    editing,
    resolveDropAt,
    setHover,
    applyMove,
    registerRow,
    unregisterRow,
  } = usePlannerEditing();
  const dragControls = useDragControls();
  const [, startTransition] = useTransition();
  const rowRef = useRef<HTMLDivElement | null>(null);
  const rowId = useId();

  const hasRecipe = entry.recipe && entry.recipeId;
  const name = entry.recipe?.name || entry.title || "Untitled";
  const meta = metaMap.get(String(entry.id));
  const servings = meta?.servings ?? null;

  const href = hasRecipe
    ? `/recipes/${entry.recipe!.slug}${servings ? `?servings=${servings}` : ""}`
    : null;

  // Register this row so resolveDropAt can compute "above/below" within
  // the section it lives in.
  useEffect(() => {
    if (!editing || !rowRef.current) return;
    const el = rowRef.current;
    registerRow({
      id: rowId,
      el,
      entryId: entry.id,
      date: entry.date,
      entryType: entry.entryType,
    });
    return () => unregisterRow(rowId);
  }, [
    editing,
    registerRow,
    unregisterRow,
    rowId,
    entry.id,
    entry.date,
    entry.entryType,
  ]);

  const inner = (
    <div
      className={css({
        display: "flex",
        gap: "8px",
        alignItems: "center",
        flex: 1,
        minW: 0,
      })}
    >
      <div
        className={css({
          w: "36px",
          h: "36px",
          borderRadius: "6px",
          overflow: "hidden",
          flexShrink: 0,
          position: "relative",
          bg: "neutral.100",
        })}
      >
        {hasRecipe && entry.recipe?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={getRecipeImageUrl(entry.recipeId!)}
            alt=""
            className={css({
              w: "100%",
              h: "100%",
              objectFit: "cover",
            })}
          />
        ) : (
          <RecipePlaceholder name={name} />
        )}
      </div>
      <div className={css({ minW: 0, flex: 1 })}>
        <div
          className={css({
            fontSize: "12px",
            fontWeight: "500",
            color: "neutral.700",
            lineClamp: 2,
          })}
        >
          {name}
        </div>
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            gap: "4px",
            mt: "2px",
            fontSize: "10px",
            color: "neutral.400",
          })}
        >
          <ServingsEditor
            entryId={entry.id}
            initial={servings}
            parentEntryId={meta?.parentEntryId ?? null}
          />
          {entry.entryType === "side" && (
            <span
              className={css({
                display: "inline-flex",
                alignItems: "center",
                px: "4px",
                py: "0",
                fontSize: "9px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                color: "brand.600",
                bg: "brand.50",
                borderRadius: "3px",
              })}
            >
              Side
            </span>
          )}
        </div>
      </div>
    </div>
  );

  // Non-recipe entries are free-text notes (e.g. "leftovers"). Render them
  // with an outline-only style so it's visually obvious they aren't tappable.
  const rowStyle = css({
    display: "flex",
    alignItems: "center",
    gap: "4px",
    p: "6px",
    pl: isNestedSide ? "16px" : "6px",
    borderRadius: "8px",
    bg: href ? "neutral.50" : "transparent",
    border: href ? "none" : "1px dashed",
    borderColor: href ? "transparent" : "neutral.200",
    _hover: !editing && href ? { bg: "neutral.100" } : {},
    transition: "background 0.15s ease",
  });

  if (!editing) {
    return (
      <div className={rowStyle}>
        {href ? (
          <Link href={href} className={css({ flex: 1, minW: 0 })}>
            {inner}
          </Link>
        ) : (
          inner
        )}
      </div>
    );
  }

  // Edit mode: draggable row with a grip handle. The optional drop
  // indicator above this row appears when another row is hovering at this
  // row's "drop above" position.
  return (
    <>
      {isHoveredBefore && <DropIndicator />}
      <motion.div
        ref={rowRef}
        layout
        drag
        dragControls={dragControls}
        dragListener={false}
        dragSnapToOrigin
        dragElastic={0.15}
        whileDrag={{
          scale: 1.04,
          zIndex: 50,
          boxShadow: "0 12px 28px rgba(0,0,0,0.18)",
        }}
        onDrag={(_, info) => {
          const target = resolveDropAt(info.point.x, info.point.y);
          setHover(target);
        }}
        onDragEnd={(_, info) => {
          const target = resolveDropAt(info.point.x, info.point.y);
          setHover(null);
          if (!target) return;
          // No-op when the resolved drop matches the row's current position.
          if (
            target.date === entry.date &&
            target.entryType === entry.entryType &&
            target.beforeId == null
          ) {
            return;
          }
          startTransition(() => {
            applyMove({
              id: entry.id,
              date: target.date,
              entryType: target.entryType,
              beforeId: target.beforeId,
            });
            return moveMealAction(entry.id, target.date, target.entryType);
          });
        }}
        className={rowStyle}
        style={{ cursor: "default", touchAction: "none", position: "relative" }}
      >
        <button
          type="button"
          onPointerDown={(e) => dragControls.start(e)}
          aria-label="Drag to move meal"
          className={css({
            flexShrink: 0,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            w: "20px",
            h: "28px",
            color: "neutral.400",
            bg: "transparent",
            border: "none",
            cursor: "grab",
            _active: { cursor: "grabbing" },
            touchAction: "none",
          })}
        >
          <GripIcon />
        </button>
        <div className={css({ flex: 1, minW: 0 })}>{inner}</div>
        <DeleteMealButton entryId={entry.id} />
      </motion.div>
    </>
  );
}

function GripIcon() {
  return (
    <svg
      width="12"
      height="16"
      viewBox="0 0 12 16"
      fill="currentColor"
      aria-hidden
    >
      <circle cx="3" cy="3" r="1.4" />
      <circle cx="9" cy="3" r="1.4" />
      <circle cx="3" cy="8" r="1.4" />
      <circle cx="9" cy="8" r="1.4" />
      <circle cx="3" cy="13" r="1.4" />
      <circle cx="9" cy="13" r="1.4" />
    </svg>
  );
}
