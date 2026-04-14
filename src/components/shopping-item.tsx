"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { css } from "styled-system/css";
import {
  toggleShoppingItem,
  toggleMergedShoppingItems,
  updateItemNoteAction,
  deleteItemAction,
  deleteItemsAction,
} from "@/app/shopping/actions";
import { useRouter } from "next/navigation";
import { queueOfflineAction } from "@/lib/sync";

export function ShoppingItem({
  listId,
  itemId,
  sourceIds,
  display,
  checked: initialChecked,
  recipes,
}: {
  listId: string;
  itemId: string;
  sourceIds?: string[];
  display: string;
  checked: boolean;
  recipes?: { recipeId: string; name: string; slug: string }[];
}) {
  const [isPending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(display);
  const router = useRouter();

  const hasRecipes = recipes && recipes.length > 0;

  function handleToggle(e: React.MouseEvent) {
    // Don't toggle when clicking recipe links, expand button, edit, or delete
    if (
      (e.target as HTMLElement).closest(
        "a, [data-expand], [data-edit], [data-delete], input"
      )
    )
      return;
    startTransition(async () => {
      try {
        if (sourceIds && sourceIds.length > 1) {
          await toggleMergedShoppingItems(listId, sourceIds, !initialChecked);
        } else {
          await toggleShoppingItem(listId, itemId, !initialChecked);
        }
        router.refresh();
      } catch {
        // Offline — queue for background sync
        const ids = sourceIds && sourceIds.length > 1 ? sourceIds : [itemId];
        for (const id of ids) {
          queueOfflineAction({
            url: `/api/households/shopping/items/${id}`,
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ checked: !initialChecked }),
          });
        }
      }
    });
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
        onClick={handleToggle}
        className={css({
          display: "flex",
          alignItems: "flex-start",
          gap: "12px",
          w: "100%",
          textAlign: "left",
          py: "12px",
          px: "4px",
          cursor: "pointer",
          opacity: isPending ? 0.5 : 1,
          transition: "opacity 0.15s ease",
        })}
      >
        {/* Checkbox */}
        <div
          className={css({
            w: "22px",
            h: "22px",
            borderRadius: "6px",
            border: "2px solid",
            borderColor: initialChecked ? "brand.500" : "neutral.300",
            bg: initialChecked ? "brand.500" : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            mt: "1px",
            transition: "all 0.15s ease",
          })}
        >
          {initialChecked && (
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

        {/* Text + recipe indicator */}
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
            <>
              <span
                className={css({
                  fontSize: "15px",
                  lineHeight: "1.4",
                  color: initialChecked ? "neutral.400" : "neutral.700",
                  textDecoration: initialChecked ? "line-through" : "none",
                })}
              >
                {display}
              </span>

              {/* Inline recipe tags (collapsed view) */}
              {hasRecipes && !expanded && !initialChecked && (
                <span
                  className={css({
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    ml: "8px",
                    verticalAlign: "middle",
                  })}
                >
                  {recipes.length === 1 ? (
                    <span
                      className={css({
                        fontSize: "11px",
                        color: "neutral.400",
                        fontWeight: "500",
                      })}
                    >
                      {recipes[0].name}
                    </span>
                  ) : (
                    <span
                      className={css({
                        fontSize: "11px",
                        color: "neutral.400",
                        fontWeight: "500",
                      })}
                    >
                      {recipes.length} recipes
                    </span>
                  )}
                </span>
              )}
            </>
          )}
        </div>

        {/* Action buttons */}
        {!initialChecked && !editing && (
          <div className={css({ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0, mt: "-2px" })}>
            {/* Edit button */}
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

            {/* Expand chevron */}
            {hasRecipes && (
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

            {/* Delete button */}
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
          </div>
        )}

        {/* For checked items, just show delete */}
        {initialChecked && (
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
              flexShrink: 0,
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

      {/* Expanded recipe list */}
      {expanded && hasRecipes && (
        <div
          className={css({
            pl: "38px",
            pb: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          })}
        >
          {recipes.map((r) => (
            <Link
              key={r.recipeId}
              href={`/recipes/${r.slug}`}
              className={css({
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "13px",
                color: "brand.600",
                fontWeight: "500",
                py: "2px",
                _hover: { color: "brand.700", textDecoration: "underline" },
                transition: "color 0.1s",
              })}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              {r.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
