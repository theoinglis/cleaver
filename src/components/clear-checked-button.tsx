"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { css } from "styled-system/css";
import { deleteItemsAction } from "@/app/shopping/actions";

export function ClearCheckedButton({
  listId,
  itemIds,
}: {
  listId: string;
  itemIds: string[];
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleClear() {
    startTransition(async () => {
      await deleteItemsAction(listId, itemIds);
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleClear}
      disabled={isPending}
      className={css({
        fontSize: "12px",
        fontWeight: "500",
        color: "neutral.400",
        bg: "transparent",
        border: "none",
        cursor: "pointer",
        px: "8px",
        py: "4px",
        borderRadius: "4px",
        _hover: { color: "red.400", bg: "red.50" },
        _disabled: { opacity: 0.5, cursor: "not-allowed" },
        transition: "all 0.15s",
      })}
    >
      {isPending ? "Clearing..." : "Clear all"}
    </button>
  );
}
