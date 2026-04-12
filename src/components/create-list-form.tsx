"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import { createListAction } from "@/app/shopping/actions";

export function CreateListButton() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={css({
          px: "14px",
          py: "8px",
          borderRadius: "8px",
          bg: "brand.500",
          fontSize: "14px",
          fontWeight: "600",
          color: "white",
          border: "none",
          cursor: "pointer",
          _hover: { bg: "brand.600" },
        })}
      >
        + New list
      </button>
    );
  }

  return (
    <form
      action={(formData) => {
        startTransition(() => createListAction(formData));
      }}
      className={css({
        display: "flex",
        gap: "8px",
        alignItems: "center",
      })}
    >
      <input
        name="name"
        type="text"
        placeholder="List name..."
        autoFocus
        required
        className={css({
          fontSize: "14px",
          px: "12px",
          py: "8px",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "8px",
          _focus: { outline: "none", borderColor: "brand.400" },
        })}
      />
      <button
        type="submit"
        disabled={isPending}
        className={css({
          px: "14px",
          py: "8px",
          borderRadius: "8px",
          bg: "brand.500",
          fontSize: "14px",
          fontWeight: "600",
          color: "white",
          border: "none",
          cursor: "pointer",
          _hover: { bg: "brand.600" },
          _disabled: { opacity: 0.5 },
        })}
      >
        {isPending ? "Creating..." : "Create"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className={css({
          px: "10px",
          py: "8px",
          fontSize: "14px",
          bg: "transparent",
          color: "neutral.500",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "8px",
          cursor: "pointer",
          _hover: { bg: "neutral.50" },
        })}
      >
        Cancel
      </button>
    </form>
  );
}
