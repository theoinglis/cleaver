"use client";

import { useState, useRef, useTransition } from "react";
import { css } from "styled-system/css";
import { addItemAction } from "@/app/shopping/actions";
import { useRouter } from "next/navigation";

export function AddShoppingItem({ listId }: { listId: string }) {
  const [value, setValue] = useState("");
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim() || isPending) return;

    startTransition(async () => {
      await addItemAction(listId, value);
      setValue("");
      router.refresh();
      inputRef.current?.focus();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={css({
        display: "flex",
        gap: "8px",
        mb: "24px",
      })}
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Add an item..."
        className={css({
          flex: 1,
          px: "14px",
          py: "10px",
          borderRadius: "10px",
          border: "1px solid",
          borderColor: "neutral.200",
          fontSize: "14px",
          outline: "none",
          bg: "white",
          transition: "border-color 0.15s",
          _focus: { borderColor: "brand.400" },
          _placeholder: { color: "neutral.400" },
        })}
      />
      <button
        type="submit"
        disabled={isPending || !value.trim()}
        className={css({
          px: "16px",
          py: "10px",
          bg: "brand.500",
          color: "white",
          border: "none",
          borderRadius: "10px",
          fontSize: "14px",
          fontWeight: "600",
          cursor: "pointer",
          transition: "all 0.15s",
          flexShrink: 0,
          _hover: { bg: "brand.600" },
          _disabled: { opacity: 0.5, cursor: "not-allowed" },
        })}
      >
        {isPending ? "Adding..." : "Add"}
      </button>
    </form>
  );
}
