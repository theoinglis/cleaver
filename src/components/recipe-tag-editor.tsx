"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { css } from "styled-system/css";
import { CategoryOrTag } from "@/lib/types";
import {
  updateRecipeTagsAction,
  updateRecipeCategoriesAction,
} from "@/app/recipes/actions";
import {
  createCategoryAction,
  createTagAction,
} from "@/app/organizers/actions";

interface RecipeTagEditorProps {
  slug: string;
  type: "category" | "tag";
  current: { id: string; name: string; slug: string }[];
  available: CategoryOrTag[];
}

export function RecipeTagEditor({
  slug,
  type,
  current,
  available,
}: RecipeTagEditorProps) {
  const [items, setItems] = useState(current);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedIds = new Set(items.map((i) => i.id));
  const filtered = available.filter(
    (a) =>
      !selectedIds.has(a.id) &&
      a.name.toLowerCase().includes(search.toLowerCase())
  );
  const canCreate =
    search.trim().length > 0 &&
    !available.some(
      (a) => a.name.toLowerCase() === search.trim().toLowerCase()
    );

  function save(newItems: { id: string; name: string; slug: string }[]) {
    setItems(newItems);
    startTransition(async () => {
      if (type === "category") {
        await updateRecipeCategoriesAction(slug, newItems);
      } else {
        await updateRecipeTagsAction(slug, newItems);
      }
    });
  }

  function addItem(item: CategoryOrTag) {
    const newItems = [...items, { id: item.id, name: item.name, slug: item.slug }];
    save(newItems);
    setSearch("");
    inputRef.current?.focus();
  }

  function removeItem(id: string) {
    save(items.filter((i) => i.id !== id));
  }

  function handleCreate() {
    const name = search.trim();
    startTransition(async () => {
      const created =
        type === "category"
          ? await createCategoryAction(name)
          : await createTagAction(name);
      const newItems = [
        ...items,
        { id: created.id, name: created.name, slug: created.slug },
      ];
      setItems(newItems);
      if (type === "category") {
        await updateRecipeCategoriesAction(slug, newItems);
      } else {
        await updateRecipeTagsAction(slug, newItems);
      }
    });
    setSearch("");
  }

  const label = type === "category" ? "Categories" : "Tags";
  const pillColor = type === "category" ? "brand" : "neutral";

  return (
    <div ref={containerRef} className={css({ position: "relative" })}>
      <div
        className={css({
          fontSize: "11px",
          fontWeight: "600",
          color: "neutral.400",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          mb: "8px",
        })}
      >
        {label}
      </div>
      <div
        className={css({
          display: "flex",
          flexWrap: "wrap",
          gap: "6px",
          alignItems: "center",
        })}
      >
        {items.map((item) => (
          <span
            key={item.id}
            className={css({
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "13px",
              fontWeight: "500",
              color: `${pillColor}.700`,
              bg: `${pillColor}.50`,
              px: "10px",
              py: "4px",
              borderRadius: "999px",
              opacity: isPending ? 0.6 : 1,
              transition: "opacity 0.15s ease",
            })}
          >
            {item.name}
            <button
              onClick={() => removeItem(item.id)}
              disabled={isPending}
              className={css({
                bg: "transparent",
                border: "none",
                cursor: "pointer",
                p: "0",
                display: "flex",
                alignItems: "center",
                color: `${pillColor}.400`,
                _hover: { color: `${pillColor}.700` },
              })}
              title={`Remove ${item.name}`}
            >
              <XIcon size={12} />
            </button>
          </span>
        ))}
        <button
          onClick={() => {
            setOpen(true);
            setTimeout(() => inputRef.current?.focus(), 0);
          }}
          className={css({
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "13px",
            fontWeight: "500",
            color: "neutral.400",
            bg: "transparent",
            border: "1px dashed",
            borderColor: "neutral.300",
            px: "10px",
            py: "4px",
            borderRadius: "999px",
            cursor: "pointer",
            _hover: { borderColor: "neutral.400", color: "neutral.500" },
            transition: "all 0.15s ease",
          })}
        >
          <PlusIcon size={12} /> Add
        </button>
      </div>

      {open && (
        <div
          className={css({
            position: "absolute",
            top: "100%",
            left: 0,
            mt: "6px",
            w: "260px",
            bg: "white",
            borderRadius: "10px",
            shadow: "0 4px 20px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08)",
            border: "1px solid",
            borderColor: "neutral.200",
            zIndex: 100,
            overflow: "hidden",
          })}
        >
          <div className={css({ p: "8px", borderBottom: "1px solid", borderColor: "neutral.100" })}>
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && canCreate) {
                  handleCreate();
                } else if (e.key === "Enter" && filtered.length === 1) {
                  addItem(filtered[0]);
                } else if (e.key === "Escape") {
                  setOpen(false);
                  setSearch("");
                }
              }}
              placeholder={`Search ${label.toLowerCase()}...`}
              className={css({
                w: "100%",
                border: "none",
                outline: "none",
                fontSize: "13px",
                color: "neutral.800",
                py: "4px",
                px: "4px",
                _placeholder: { color: "neutral.400" },
              })}
            />
          </div>
          <div
            className={css({
              maxH: "200px",
              overflow: "auto",
              py: "4px",
            })}
          >
            {filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => addItem(item)}
                className={css({
                  display: "block",
                  w: "100%",
                  textAlign: "left",
                  px: "12px",
                  py: "8px",
                  fontSize: "13px",
                  color: "neutral.700",
                  bg: "transparent",
                  border: "none",
                  cursor: "pointer",
                  _hover: { bg: "neutral.50" },
                })}
              >
                {item.name}
              </button>
            ))}
            {canCreate && (
              <button
                onClick={handleCreate}
                className={css({
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  w: "100%",
                  textAlign: "left",
                  px: "12px",
                  py: "8px",
                  fontSize: "13px",
                  color: "brand.600",
                  fontWeight: "500",
                  bg: "transparent",
                  border: "none",
                  cursor: "pointer",
                  _hover: { bg: "brand.50" },
                })}
              >
                <PlusIcon size={12} /> Create &ldquo;{search.trim()}&rdquo;
              </button>
            )}
            {filtered.length === 0 && !canCreate && (
              <div
                className={css({
                  px: "12px",
                  py: "8px",
                  fontSize: "13px",
                  color: "neutral.400",
                })}
              >
                No {label.toLowerCase()} found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function XIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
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
  );
}

function PlusIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
