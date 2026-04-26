"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { css } from "styled-system/css";
import type { RecipeInstruction } from "@/lib/types";
import {
  addInstructionAction,
  deleteInstructionAction,
  updateInstructionAction,
} from "@/app/recipes/actions";
import { useRecipeEditing } from "@/components/recipe-editing";

export function InstructionsEditor({
  slug,
  instructions,
}: {
  slug: string;
  instructions: RecipeInstruction[];
}) {
  const { editing } = useRecipeEditing();
  const [newStep, setNewStep] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleAdd() {
    const text = newStep.trim();
    if (!text) return;
    startTransition(async () => {
      await addInstructionAction(slug, text);
      setNewStep("");
    });
  }

  function handleDelete(id: string) {
    setPendingDeleteId(id);
    startTransition(async () => {
      await deleteInstructionAction(slug, id);
      setPendingDeleteId(null);
    });
  }

  // Hide the section entirely when there's nothing to show and we're not in
  // edit mode — matches the previous behavior of only rendering Instructions
  // when the recipe has any.
  if (instructions.length === 0 && !editing) return null;

  return (
    <section>
      <h2
        className={css({
          fontSize: "20px",
          fontWeight: "700",
          color: "neutral.900",
          mb: "20px",
          letterSpacing: "-0.01em",
        })}
      >
        Instructions
      </h2>
      <ol
        className={css({
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
          gap: "24px",
        })}
      >
        {instructions.map((step, i) => (
          <InstructionRow
            key={step.id || i}
            slug={slug}
            step={step}
            index={i}
            editing={editing}
            isDeleting={pendingDeleteId === step.id}
            onDelete={() => step.id && handleDelete(step.id)}
          />
        ))}
      </ol>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
          className={css({
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            mt: "24px",
            pt: "16px",
            borderTop: "1px dashed",
            borderColor: "neutral.200",
          })}
        >
          <textarea
            value={newStep}
            onChange={(e) => setNewStep(e.target.value)}
            placeholder="Add a new step..."
            rows={3}
            className={css({
              w: "100%",
              fontSize: "14px",
              lineHeight: "1.5",
              px: "10px",
              py: "8px",
              border: "1px solid",
              borderColor: "neutral.200",
              borderRadius: "6px",
              resize: "vertical",
              fontFamily: "inherit",
              _focus: { outline: "none", borderColor: "brand.400" },
            })}
          />
          <button
            type="submit"
            disabled={isPending || !newStep.trim()}
            className={css({
              alignSelf: "flex-start",
              fontSize: "13px",
              fontWeight: "600",
              px: "14px",
              py: "7px",
              bg: "brand.500",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              _hover: { bg: "brand.600" },
              _disabled: { opacity: 0.5, cursor: "default" },
            })}
          >
            {isPending ? "Adding..." : "Add step"}
          </button>
        </form>
      )}
    </section>
  );
}

function InstructionRow({
  slug,
  step,
  index,
  editing,
  isDeleting,
  onDelete,
}: {
  slug: string;
  step: RecipeInstruction;
  index: number;
  editing: boolean;
  isDeleting: boolean;
  onDelete: () => void;
}) {
  const [text, setText] = useState(step.text);
  const [savePending, startSave] = useTransition();
  const initialText = useRef(step.text);

  // Keep local text in sync if the upstream value changes (e.g. after a
  // sibling row triggers a refetch).
  useEffect(() => {
    if (step.text !== initialText.current) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setText(step.text);
      initialText.current = step.text;
    }
  }, [step.text]);

  function commit() {
    if (!step.id) return;
    if (text === initialText.current) return;
    startSave(async () => {
      await updateInstructionAction(slug, step.id, text);
      initialText.current = text;
    });
  }

  return (
    <li
      className={css({
        display: "flex",
        gap: "16px",
        opacity: isDeleting ? 0.4 : 1,
        transition: "opacity 0.15s",
      })}
    >
      <div
        className={css({
          flexShrink: 0,
          w: "32px",
          h: "32px",
          borderRadius: "50%",
          bg: "brand.500",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "14px",
          fontWeight: "700",
          mt: "2px",
        })}
      >
        {index + 1}
      </div>
      <div className={css({ flex: 1, minW: 0 })}>
        {step.title && !editing && (
          <h3
            className={css({
              fontSize: "16px",
              fontWeight: "600",
              color: "neutral.800",
              mb: "6px",
            })}
          >
            {step.title}
          </h3>
        )}
        {editing ? (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            rows={Math.max(2, Math.ceil(text.length / 60))}
            className={css({
              w: "100%",
              fontSize: "15px",
              lineHeight: "1.7",
              color: "neutral.700",
              px: "10px",
              py: "8px",
              border: "1px solid",
              borderColor: "neutral.200",
              borderRadius: "6px",
              resize: "vertical",
              fontFamily: "inherit",
              _focus: { outline: "none", borderColor: "brand.400" },
            })}
          />
        ) : (
          <p
            className={css({
              fontSize: "15px",
              lineHeight: "1.7",
              color: "neutral.600",
            })}
          >
            {step.text}
          </p>
        )}
      </div>
      {editing && (
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting || savePending}
          aria-label="Delete step"
          className={css({
            flexShrink: 0,
            alignSelf: "flex-start",
            mt: "4px",
            w: "26px",
            h: "26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "16px",
            lineHeight: 1,
            color: "#dc2626",
            bg: "transparent",
            border: "1px solid",
            borderColor: "neutral.200",
            borderRadius: "6px",
            cursor: "pointer",
            _hover: { bg: "#fef2f2", borderColor: "#fca5a5" },
            _disabled: { opacity: 0.4, cursor: "default" },
          })}
        >
          &times;
        </button>
      )}
    </li>
  );
}
