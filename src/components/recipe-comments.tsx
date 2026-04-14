"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import { useRouter } from "next/navigation";
import { addCommentAction, deleteCommentAction } from "@/app/recipes/actions";
import type { RecipeComment } from "@/lib/types";

export function RecipeComments({
  slug,
  recipeId,
  comments,
  currentUserId,
}: {
  slug: string;
  recipeId: string;
  comments: RecipeComment[];
  currentUserId: string;
}) {
  const [text, setText] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    startTransition(async () => {
      await addCommentAction(slug, recipeId, trimmed);
      setText("");
      router.refresh();
    });
  }

  function handleDelete(commentId: string) {
    startTransition(async () => {
      await deleteCommentAction(slug, commentId);
      router.refresh();
    });
  }

  function formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <section>
      <h2
        className={css({
          fontSize: "20px",
          fontWeight: "700",
          color: "neutral.900",
          mb: "16px",
          letterSpacing: "-0.01em",
        })}
      >
        Comments
      </h2>

      {/* Comment list */}
      {comments.length > 0 && (
        <div
          className={css({
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            mb: "20px",
          })}
        >
          {comments.map((comment) => (
            <div
              key={comment.id}
              className={css({
                bg: "neutral.50",
                borderRadius: "10px",
                p: "14px",
                border: "1px solid",
                borderColor: "neutral.100",
              })}
            >
              <div
                className={css({
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: "6px",
                })}
              >
                <div
                  className={css({
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  })}
                >
                  <div
                    className={css({
                      w: "24px",
                      h: "24px",
                      borderRadius: "6px",
                      bg: "brand.400",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                      fontSize: "10px",
                      fontWeight: "700",
                      flexShrink: 0,
                    })}
                  >
                    {comment.user.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)}
                  </div>
                  <span
                    className={css({
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "neutral.700",
                    })}
                  >
                    {comment.user.fullName}
                  </span>
                  <span
                    className={css({
                      fontSize: "11px",
                      color: "neutral.400",
                    })}
                  >
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
                {comment.userId === currentUserId && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    disabled={isPending}
                    className={css({
                      bg: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "neutral.400",
                      _hover: { color: "#dc2626" },
                      p: "2px",
                      transition: "color 0.15s",
                    })}
                    title="Delete comment"
                  >
                    <TrashIcon />
                  </button>
                )}
              </div>
              <p
                className={css({
                  fontSize: "14px",
                  color: "neutral.700",
                  lineHeight: "1.5",
                  whiteSpace: "pre-wrap",
                })}
              >
                {comment.text}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Add comment form */}
      <form
        onSubmit={handleSubmit}
        className={css({
          display: "flex",
          gap: "8px",
        })}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          rows={2}
          className={css({
            flex: 1,
            px: "12px",
            py: "10px",
            borderRadius: "10px",
            border: "1px solid",
            borderColor: "neutral.200",
            fontSize: "14px",
            color: "neutral.700",
            resize: "vertical",
            _focus: {
              outline: "none",
              borderColor: "brand.400",
              shadow: "0 0 0 3px rgba(196,160,138,0.15)",
            },
            _placeholder: { color: "neutral.400" },
          })}
        />
        <button
          type="submit"
          disabled={isPending || !text.trim()}
          className={css({
            alignSelf: "flex-end",
            px: "16px",
            py: "10px",
            borderRadius: "10px",
            bg: "brand.500",
            color: "white",
            fontSize: "13px",
            fontWeight: "600",
            border: "none",
            cursor: "pointer",
            _hover: { bg: "brand.600" },
            _disabled: { opacity: 0.5, cursor: "not-allowed" },
            transition: "all 0.15s",
            whiteSpace: "nowrap",
          })}
        >
          {isPending ? "Posting..." : "Post"}
        </button>
      </form>
    </section>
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
