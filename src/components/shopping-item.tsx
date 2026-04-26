"use client";

import { useOptimistic, useState, useTransition, useRef } from "react";
import Link from "next/link";
import { css } from "styled-system/css";
import {
  toggleShoppingItem,
  toggleMergedShoppingItems,
  updateItemNoteAction,
  updateItemQuantityAction,
  deleteItemAction,
  deleteItemsAction,
} from "@/app/shopping/actions";
import { useRouter } from "next/navigation";
import { queueOfflineAction } from "@/lib/sync";
import { useShoppingEditing } from "@/components/shopping-editing";

export function ShoppingItem({
  listId,
  itemId,
  sourceIds,
  display,
  foodName,
  quantityDisplay,
  quantity,
  unitName,
  rawTexts,
  checked: initialChecked,
  recipes,
}: {
  listId: string;
  itemId: string;
  sourceIds?: string[];
  display: string;
  foodName?: string;
  quantityDisplay?: string;
  quantity?: number;
  unitName?: string;
  rawTexts?: {
    prefix?: string;
    body: string;
    recipeName?: string;
    recipeSlug?: string;
  }[];
  checked: boolean;
  recipes?: { recipeId: string; name: string; slug: string }[];
}) {
  const [isPending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(display);
  const [editingQty, setEditingQty] = useState(false);
  const [qtyValue, setQtyValue] = useState(String(quantity || 0));
  const qtyInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Optimistic checked state — flips immediately on tap, the server action
  // catches up in the background and `router.refresh()` reconciles. This
  // keeps the checkbox feel snappy even on a slow connection.
  const [checked, setCheckedOptimistic] = useOptimistic(
    initialChecked,
    (_, next: boolean) => next
  );

  // Edit mode controls visibility of the qty stepper, edit pencil, and
  // delete button. The checkbox tap and expand chevron stay live always.
  const { editing: editMode } = useShoppingEditing();

  const hasRecipes = recipes && recipes.length > 0;
  const hasRawTexts = rawTexts && rawTexts.length > 0;
  const showExpand = hasRecipes || hasRawTexts;
  const recipeCount = recipes?.length || 0;
  const displayName = foodName || display;
  const hasQuantity = typeof quantity === "number" && quantity > 0;

  // Tap the checkbox to tick/untick. Stop propagation so the row's
  // expand handler doesn't also fire.
  function handleCheck(e: React.MouseEvent) {
    e.stopPropagation();
    const next = !checked;
    startTransition(async () => {
      setCheckedOptimistic(next);
      try {
        if (sourceIds && sourceIds.length > 1) {
          await toggleMergedShoppingItems(listId, sourceIds, next);
        } else {
          await toggleShoppingItem(listId, itemId, next);
        }
        router.refresh();
      } catch {
        const ids = sourceIds && sourceIds.length > 1 ? sourceIds : [itemId];
        for (const id of ids) {
          queueOfflineAction({
            url: `/api/households/shopping/items/${id}`,
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ checked: next }),
          });
        }
      }
    });
  }

  // Tap anywhere else on the row → expand/collapse the detail. The
  // checkbox + per-control buttons each have their own click handlers
  // (with stopPropagation) so they don't fall through here.
  function handleRowClick(e: React.MouseEvent) {
    if (
      (e.target as HTMLElement).closest(
        "a, [data-checkbox], [data-edit], [data-delete], [data-qty], input, button"
      )
    )
      return;
    if (showExpand) setExpanded(!expanded);
  }

  function handleSaveEdit() {
    const trimmed = editValue.trim();
    if (!trimmed || trimmed === display) {
      setEditing(false);
      setEditValue(display);
      return;
    }
    startTransition(async () => {
      try {
        await updateItemNoteAction(listId, itemId, trimmed);
        setEditing(false);
        router.refresh();
      } catch {
        setEditing(false);
        queueOfflineAction({
          url: `/api/households/shopping/items/${itemId}`,
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note: trimmed, display: trimmed }),
        });
      }
    });
  }

  function handleQuantityChange(delta: number) {
    const newQty = Math.max(0, (quantity || 0) + delta);
    startTransition(async () => {
      try {
        await updateItemQuantityAction(listId, itemId, newQty);
        router.refresh();
      } catch {
        queueOfflineAction({
          url: `/api/households/shopping/items/${itemId}`,
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: newQty }),
        });
      }
    });
  }

  function handleQtySave() {
    const parsed = parseFloat(qtyValue);
    const newQty = isNaN(parsed) ? 0 : Math.max(0, parsed);
    setEditingQty(false);
    if (newQty === quantity) return;
    startTransition(async () => {
      try {
        await updateItemQuantityAction(listId, itemId, newQty);
        router.refresh();
      } catch {
        queueOfflineAction({
          url: `/api/households/shopping/items/${itemId}`,
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: newQty }),
        });
      }
    });
  }

  function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    startTransition(async () => {
      try {
        if (sourceIds && sourceIds.length > 1) {
          await deleteItemsAction(listId, sourceIds);
        } else {
          await deleteItemAction(listId, itemId);
        }
        router.refresh();
      } catch {
        const ids = sourceIds && sourceIds.length > 1 ? sourceIds : [itemId];
        for (const id of ids) {
          queueOfflineAction({
            url: `/api/households/shopping/items/${id}`,
            method: "DELETE",
          });
        }
      }
    });
  }

  const qtyBtnStyle = css({
    w: "22px",
    h: "22px",
    borderRadius: "4px",
    border: "1px solid transparent",
    bg: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "neutral.300",
    fontSize: "13px",
    fontWeight: "700",
    lineHeight: 1,
    _hover: { color: "neutral.600", bg: "neutral.100", borderColor: "neutral.200" },
    _disabled: { opacity: 0.3, cursor: "default" },
    transition: "all 0.1s",
  });

  return (
    <div
      className={css({
        borderBottomWidth: "1px",
        borderBottomStyle: "solid",
        borderBottomColor: "neutral.100",
        _last: { borderBottom: "none" },
      })}
    >
      <div
        onClick={handleRowClick}
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "12px",
          w: "100%",
          textAlign: "left",
          py: "12px",
          px: "4px",
          cursor: showExpand ? "pointer" : "default",
          opacity: isPending ? 0.5 : 1,
          transition: "opacity 0.15s ease",
        })}
      >
        {/* Checkbox — its own click target so the row click can be reserved
            for expand/collapse. */}
        <div
          data-checkbox
          onClick={handleCheck}
          role="checkbox"
          aria-checked={checked}
          tabIndex={0}
          className={css({
            w: "22px",
            h: "22px",
            borderRadius: "6px",
            border: "2px solid",
            borderColor: checked ? "brand.500" : "neutral.300",
            bg: checked ? "brand.500" : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            cursor: "pointer",
            transition: "all 0.15s ease",
          })}
        >
          {checked && (
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>

        {/* Food name + quantity */}
        <div className={css({ flex: 1, minW: 0 })}>
          {editing ? (
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveEdit();
                if (e.key === "Escape") {
                  setEditing(false);
                  setEditValue(display);
                }
              }}
              onBlur={handleSaveEdit}
              autoFocus
              className={css({
                w: "100%",
                fontSize: "15px",
                px: "8px",
                py: "2px",
                border: "1px solid",
                borderColor: "brand.400",
                borderRadius: "6px",
                outline: "none",
                color: "neutral.700",
              })}
            />
          ) : (
            <div className={css({ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" })}>
              <span
                className={css({
                  fontSize: "15px",
                  lineHeight: "1.4",
                  fontWeight: "500",
                  color: checked ? "neutral.400" : "neutral.800",
                  textDecoration: checked ? "line-through" : "none",
                })}
              >
                {displayName}
              </span>
              {/* Quantity display / editor — stepper buttons + click-to-edit
                  number only render in edit mode. Otherwise it's plain text. */}
              {hasQuantity && !checked && (
                <div
                  data-qty
                  className={css({
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0px",
                  })}
                >
                  {editingQty && editMode ? (
                    <input
                      ref={qtyInputRef}
                      type="text"
                      inputMode="decimal"
                      value={qtyValue}
                      onChange={(e) => setQtyValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleQtySave();
                        if (e.key === "Escape") {
                          setEditingQty(false);
                          setQtyValue(String(quantity || 0));
                        }
                      }}
                      onBlur={handleQtySave}
                      autoFocus
                      className={css({
                        w: "48px",
                        textAlign: "center",
                        fontSize: "14px",
                        px: "4px",
                        py: "1px",
                        border: "1px solid",
                        borderColor: "brand.400",
                        borderRadius: "6px",
                        outline: "none",
                        color: "neutral.600",
                      })}
                    />
                  ) : editMode ? (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setQtyValue(String(quantity || 0));
                        setEditingQty(true);
                      }}
                      className={css({
                        fontSize: "14px",
                        color: "neutral.400",
                        fontWeight: "500",
                        cursor: "pointer",
                        px: "4px",
                        py: "1px",
                        borderRadius: "4px",
                        _hover: { bg: "neutral.100", color: "neutral.600" },
                        transition: "all 0.1s",
                        minW: "20px",
                        textAlign: "center",
                      })}
                    >
                      {quantityDisplay || quantity}
                    </span>
                  ) : (
                    <span
                      className={css({
                        fontSize: "14px",
                        color: "neutral.400",
                        fontWeight: "500",
                        px: "4px",
                      })}
                    >
                      {quantityDisplay || quantity}
                    </span>
                  )}
                  {editMode && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuantityChange(-1);
                        }}
                        disabled={isPending || (quantity || 0) <= 0}
                        className={qtyBtnStyle}
                      >
                        −
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuantityChange(1);
                        }}
                        disabled={isPending}
                        className={qtyBtnStyle}
                      >
                        +
                      </button>
                    </>
                  )}
                </div>
              )}
              {/* Show quantity as plain text for checked items */}
              {hasQuantity && checked && quantityDisplay && (
                <span
                  className={css({
                    fontSize: "14px",
                    color: "neutral.300",
                    textDecoration: "line-through",
                  })}
                >
                  {quantityDisplay}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Merge count pill */}
        {recipeCount > 1 && !checked && (
          <span
            className={css({
              fontSize: "11px",
              fontWeight: "600",
              color: "white",
              bg: "brand.400",
              borderRadius: "999px",
              px: "7px",
              py: "1px",
              flexShrink: 0,
              lineHeight: "1.4",
            })}
          >
            {recipeCount}
          </span>
        )}

        {/* Action buttons. Expand chevron is always available so items can
            be inspected without entering edit mode; edit pencil + delete
            are gated behind the page-level edit toggle. */}
        {!editing && (
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "2px",
              flexShrink: 0,
            })}
          >
            {!checked && editMode && (
              <div
                data-edit
                onClick={(e) => {
                  e.stopPropagation();
                  setEditValue(display);
                  setEditing(true);
                }}
                className={css({
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  w: "28px",
                  h: "28px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  color: "neutral.300",
                  _hover: { bg: "neutral.100", color: "neutral.500" },
                  transition: "all 0.15s ease",
                })}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </div>
            )}

            {/* Expand chevron — always available so items can be inspected
                without flipping into edit mode. */}
            {!checked && showExpand && (
              <div
                data-expand
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(!expanded);
                }}
                className={css({
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  w: "28px",
                  h: "28px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  color: "neutral.400",
                  _hover: { bg: "neutral.100", color: "neutral.600" },
                  transition: "all 0.15s ease",
                })}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    transform: expanded ? "rotate(180deg)" : undefined,
                    transition: "transform 0.15s ease",
                  }}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            )}

            {editMode && (
              <div
                data-delete
                onClick={handleDelete}
                className={css({
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  w: "28px",
                  h: "28px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  color: "neutral.300",
                  _hover: { bg: "red.50", color: "red.400" },
                  transition: "all 0.15s ease",
                })}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Expanded detail: raw ingredient text per recipe */}
      {expanded && (
        <div
          className={css({
            pl: "38px",
            pb: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "6px",
          })}
        >
          {/* Raw ingredient texts. Each row is a flex container that wraps
              when both children don't fit, and each child is allowed to
              shrink + ellipsis individually if it's still too wide for its
              own line. The recipe name doubles as the recipe link, so we
              don't render a separate link below. */}
          {hasRawTexts &&
            rawTexts.map((rt, i) => (
              <div
                key={i}
                className={css({
                  display: "flex",
                  alignItems: "baseline",
                  flexWrap: "wrap",
                  columnGap: "8px",
                  rowGap: "2px",
                  fontSize: "13px",
                  minW: 0,
                })}
              >
                <span
                  className={css({
                    minW: 0,
                    maxW: "100%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  })}
                  title={
                    rt.prefix ? `${rt.prefix}× ${rt.body}` : rt.body
                  }
                >
                  {rt.prefix && (
                    <>
                      <span
                        className={css({
                          color: "neutral.700",
                          fontWeight: "600",
                          fontVariantNumeric: "tabular-nums",
                        })}
                      >
                        {rt.prefix}×
                      </span>{" "}
                    </>
                  )}
                  <span
                    className={css({
                      color: "neutral.500",
                    })}
                  >
                    {rt.body}
                  </span>
                </span>
                {rt.recipeName && (
                  <span
                    className={css({
                      fontSize: "11px",
                      fontStyle: "italic",
                      color: "neutral.400",
                      minW: 0,
                      maxW: "100%",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      // Italic right-edge clip mitigation.
                      pr: "8px",
                    })}
                    title={rt.recipeName}
                  >
                    {/* Em-dash kept outside the Link so its underline
                        doesn't pick up the dash + space on hover. */}
                    <span aria-hidden>— </span>
                    {rt.recipeSlug ? (
                      <Link
                        href={`/recipes/${rt.recipeSlug}`}
                        className={css({
                          color: "brand.600",
                          fontWeight: "500",
                          _hover: {
                            color: "brand.700",
                            textDecoration: "underline",
                          },
                          transition: "color 0.1s",
                        })}
                      >
                        {rt.recipeName}
                      </Link>
                    ) : (
                      rt.recipeName
                    )}
                  </span>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
