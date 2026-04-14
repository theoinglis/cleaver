"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import type { CategoryOrTag } from "@/lib/types";
import {
  createCategoryAction,
  createTagAction,
  updateCategoryAction,
  updateTagAction,
  deleteCategoryAction,
  deleteTagAction,
} from "@/app/settings/actions";

export function SettingsOrganise({
  categories: initialCategories,
  tags: initialTags,
}: {
  categories: CategoryOrTag[];
  tags: CategoryOrTag[];
}) {
  return (
    <div
      className={css({
        display: "grid",
        gap: "40px",
        md: { gridTemplateColumns: "1fr 1fr", gap: "48px" },
      })}
    >
      <OrganizerList type="category" items={initialCategories} />
      <OrganizerList type="tag" items={initialTags} />
    </div>
  );
}

function OrganizerList({
  type,
  items: initialItems,
}: {
  type: "category" | "tag";
  items: CategoryOrTag[];
}) {
  const [items, setItems] = useState(initialItems);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [isPending, startTransition] = useTransition();
  const label = type === "category" ? "Categories" : "Tags";

  function handleCreate() {
    const name = newName.trim();
    if (!name) return;
    startTransition(async () => {
      const created =
        type === "category"
          ? await createCategoryAction(name)
          : await createTagAction(name);
      setItems((prev) =>
        [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
      );
      setNewName("");
    });
  }

  function handleRename(id: string) {
    const name = editName.trim();
    if (!name) return;
    startTransition(async () => {
      if (type === "category") {
        await updateCategoryAction(id, name);
      } else {
        await updateTagAction(id, name);
      }
      setItems((prev) =>
        prev
          .map((item) => (item.id === id ? { ...item, name } : item))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      setEditingId(null);
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      if (type === "category") {
        await deleteCategoryAction(id);
      } else {
        await deleteTagAction(id);
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
    });
  }

  return (
    <section>
      <h2
        className={css({
          fontSize: "18px",
          fontWeight: "600",
          color: "neutral.800",
          mb: "16px",
          letterSpacing: "-0.01em",
        })}
      >
        {label}
        <span
          className={css({
            fontSize: "14px",
            fontWeight: "400",
            color: "neutral.400",
            ml: "8px",
          })}
        >
          {items.length}
        </span>
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCreate();
        }}
        className={css({ display: "flex", gap: "8px", mb: "16px" })}
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={`New ${type}...`}
          className={css({
            flex: 1,
            px: "12px",
            py: "8px",
            fontSize: "14px",
            border: "1px solid",
            borderColor: "neutral.200",
            borderRadius: "8px",
            outline: "none",
            _focus: {
              borderColor: "brand.400",
              shadow: "0 0 0 2px rgba(180,130,100,0.15)",
            },
            _placeholder: { color: "neutral.400" },
          })}
        />
        <button
          type="submit"
          disabled={!newName.trim() || isPending}
          className={css({
            px: "14px",
            py: "8px",
            fontSize: "14px",
            fontWeight: "500",
            color: "white",
            bg: "brand.500",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            _hover: { bg: "brand.600" },
            _disabled: { opacity: 0.5, cursor: "default" },
            transition: "all 0.15s ease",
          })}
        >
          Add
        </button>
      </form>

      <ul
        className={css({
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
        })}
      >
        {items.map((item) => (
          <li
            key={item.id}
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "8px",
              py: "10px",
              borderBottom: "1px solid",
              borderColor: "neutral.100",
              opacity: isPending ? 0.6 : 1,
              transition: "opacity 0.15s ease",
              _last: { borderBottom: "none" },
            })}
          >
            {editingId === item.id ? (
              <>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleRename(item.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  autoFocus
                  className={css({
                    flex: 1,
                    px: "8px",
                    py: "4px",
                    fontSize: "14px",
                    border: "1px solid",
                    borderColor: "brand.400",
                    borderRadius: "6px",
                    outline: "none",
                  })}
                />
                <button
                  onClick={() => handleRename(item.id)}
                  disabled={!editName.trim() || isPending}
                  className={css({
                    bg: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "brand.600",
                    fontSize: "13px",
                    fontWeight: "500",
                    _hover: { color: "brand.700" },
                  })}
                >
                  Save
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className={css({
                    bg: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "neutral.400",
                    fontSize: "13px",
                    _hover: { color: "neutral.600" },
                  })}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <span
                  className={css({
                    flex: 1,
                    fontSize: "14px",
                    color: "neutral.700",
                  })}
                >
                  {item.name}
                </span>
                <button
                  onClick={() => {
                    setEditingId(item.id);
                    setEditName(item.name);
                  }}
                  className={css({
                    bg: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "neutral.300",
                    p: "4px",
                    display: "flex",
                    _hover: { color: "neutral.500" },
                  })}
                  title="Rename"
                >
                  <PencilIcon />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={isPending}
                  className={css({
                    bg: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "neutral.300",
                    p: "4px",
                    display: "flex",
                    _hover: { color: "red.500" },
                  })}
                  title="Delete"
                >
                  <TrashIcon />
                </button>
              </>
            )}
          </li>
        ))}
        {items.length === 0 && (
          <li
            className={css({
              py: "16px",
              fontSize: "14px",
              color: "neutral.400",
              fontStyle: "italic",
            })}
          >
            No {label.toLowerCase()} yet
          </li>
        )}
      </ul>
    </section>
  );
}

function PencilIcon() {
  return (
    <svg
      width="14"
      height="14"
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
  );
}

function TrashIcon() {
  return (
    <svg
      width="14"
      height="14"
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
  );
}
