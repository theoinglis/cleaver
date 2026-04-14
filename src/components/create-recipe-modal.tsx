"use client";

import { useState, useTransition } from "react";
import { css } from "styled-system/css";
import {
  createRecipeAction,
  importRecipeFromUrlAction,
  importRecipeFromImageAction,
} from "@/app/recipes/actions";

type Source = null | "url" | "book" | "photo";

const inputStyles = css({
  w: "100%",
  fontSize: "14px",
  px: "12px",
  py: "10px",
  border: "1px solid",
  borderColor: "neutral.200",
  borderRadius: "8px",
  color: "neutral.800",
  _focus: { outline: "none", borderColor: "brand.400" },
  _placeholder: { color: "neutral.400" },
});

const textareaStyles = css({
  w: "100%",
  fontSize: "14px",
  px: "12px",
  py: "10px",
  border: "1px solid",
  borderColor: "neutral.200",
  borderRadius: "8px",
  color: "neutral.800",
  resize: "vertical",
  fontFamily: "inherit",
  _focus: { outline: "none", borderColor: "brand.400" },
  _placeholder: { color: "neutral.400" },
});

const labelStyles = css({
  fontSize: "13px",
  fontWeight: "600",
  color: "neutral.600",
  mb: "4px",
  display: "block",
});

export function CreateRecipeButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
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
        + New recipe
      </button>
      {open && <CreateRecipeModal onClose={() => setOpen(false)} />}
    </>
  );
}

function CreateRecipeModal({ onClose }: { onClose: () => void }) {
  const [source, setSource] = useState<Source>(null);

  return (
    <div
      className={css({
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: "16px",
      })}
    >
      <div
        onClick={onClose}
        className={css({
          position: "absolute",
          inset: 0,
          bg: "rgba(0,0,0,0.4)",
        })}
      />

      <div
        className={css({
          position: "relative",
          bg: "white",
          borderRadius: "16px",
          shadow: "0 20px 60px rgba(0,0,0,0.2)",
          w: "100%",
          maxW: "600px",
          maxH: "90vh",
          display: "flex",
          flexDirection: "column",
        })}
      >
        {/* Header */}
        <div
          className={css({
            px: "24px",
            py: "20px",
            borderBottom: "1px solid",
            borderColor: "neutral.100",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          })}
        >
          <div className={css({ display: "flex", alignItems: "center", gap: "8px" })}>
            {source && (
              <button
                onClick={() => setSource(null)}
                className={css({
                  bg: "transparent",
                  border: "none",
                  fontSize: "16px",
                  color: "neutral.400",
                  cursor: "pointer",
                  _hover: { color: "neutral.600" },
                  p: "4px",
                  lineHeight: 1,
                })}
              >
                &larr;
              </button>
            )}
            <h2
              className={css({
                fontSize: "20px",
                fontWeight: "700",
                color: "neutral.900",
              })}
            >
              New Recipe
            </h2>
          </div>
          <button
            onClick={onClose}
            className={css({
              bg: "transparent",
              border: "none",
              fontSize: "20px",
              color: "neutral.400",
              cursor: "pointer",
              _hover: { color: "neutral.600" },
              p: "4px",
              lineHeight: 1,
            })}
          >
            &times;
          </button>
        </div>

        {/* Content */}
        {source === null && <SourcePicker onPick={setSource} />}
        {source === "url" && <UrlImportForm onClose={onClose} />}
        {source === "photo" && <PhotoImportForm onClose={onClose} />}
        {source === "book" && <ManualRecipeForm onClose={onClose} />}
      </div>
    </div>
  );
}

function SourcePicker({ onPick }: { onPick: (s: Source) => void }) {
  return (
    <div
      className={css({
        px: "24px",
        py: "28px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      })}
    >
      <p className={css({ fontSize: "14px", color: "neutral.500", mb: "4px" })}>
        How would you like to add this recipe?
      </p>
      <button
        onClick={() => onPick("url")}
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "14px",
          px: "20px",
          py: "16px",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "12px",
          bg: "white",
          cursor: "pointer",
          textAlign: "left",
          _hover: { bg: "neutral.50", borderColor: "neutral.300" },
          transition: "all 0.15s ease",
        })}
      >
        <span
          className={css({
            w: "40px",
            h: "40px",
            borderRadius: "10px",
            bg: "brand.50",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "brand.500",
            flexShrink: 0,
          })}
        >
          <LinkIcon />
        </span>
        <div>
          <div className={css({ fontSize: "15px", fontWeight: "600", color: "neutral.800" })}>
            Import from URL
          </div>
          <div className={css({ fontSize: "13px", color: "neutral.500", mt: "2px" })}>
            Paste a recipe link and we'll fill in the details
          </div>
        </div>
      </button>
      <button
        onClick={() => onPick("photo")}
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "14px",
          px: "20px",
          py: "16px",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "12px",
          bg: "white",
          cursor: "pointer",
          textAlign: "left",
          _hover: { bg: "neutral.50", borderColor: "neutral.300" },
          transition: "all 0.15s ease",
        })}
      >
        <span
          className={css({
            w: "40px",
            h: "40px",
            borderRadius: "10px",
            bg: "brand.50",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "brand.500",
            flexShrink: 0,
          })}
        >
          <CameraIcon />
        </span>
        <div>
          <div className={css({ fontSize: "15px", fontWeight: "600", color: "neutral.800" })}>
            Scan a photo
          </div>
          <div className={css({ fontSize: "13px", color: "neutral.500", mt: "2px" })}>
            Take a photo of a recipe from a book, card, or screen
          </div>
        </div>
      </button>
      <button
        onClick={() => onPick("book")}
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "14px",
          px: "20px",
          py: "16px",
          border: "1px solid",
          borderColor: "neutral.200",
          borderRadius: "12px",
          bg: "white",
          cursor: "pointer",
          textAlign: "left",
          _hover: { bg: "neutral.50", borderColor: "neutral.300" },
          transition: "all 0.15s ease",
        })}
      >
        <span
          className={css({
            w: "40px",
            h: "40px",
            borderRadius: "10px",
            bg: "brand.50",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "brand.500",
            flexShrink: 0,
          })}
        >
          <BookIcon />
        </span>
        <div>
          <div className={css({ fontSize: "15px", fontWeight: "600", color: "neutral.800" })}>
            From a cookbook
          </div>
          <div className={css({ fontSize: "13px", color: "neutral.500", mt: "2px" })}>
            Enter details manually with a book and page reference
          </div>
        </div>
      </button>
    </div>
  );
}

function UrlImportForm({ onClose }: { onClose: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setError("");

    startTransition(async () => {
      try {
        await importRecipeFromUrlAction(url.trim());
      } catch {
        setError("Failed to import recipe. Check the URL and try again.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div
        className={css({
          px: "24px",
          py: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        })}
      >
        <div>
          <label className={labelStyles}>
            Recipe URL <span className={css({ color: "brand.500" })}>*</span>
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.bbcgoodfood.com/recipes/..."
            required
            autoFocus
            className={inputStyles}
          />
          <p className={css({ fontSize: "12px", color: "neutral.400", mt: "6px" })}>
            Works with most recipe websites that use structured data
          </p>
        </div>
        {error && (
          <p className={css({ fontSize: "13px", color: "red.500" })}>{error}</p>
        )}
      </div>
      <div
        className={css({
          px: "24px",
          py: "16px",
          borderTop: "1px solid",
          borderColor: "neutral.100",
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
        })}
      >
        <button
          type="button"
          onClick={onClose}
          className={css({
            px: "16px",
            py: "10px",
            borderRadius: "8px",
            bg: "transparent",
            fontSize: "14px",
            fontWeight: "500",
            color: "neutral.500",
            border: "1px solid",
            borderColor: "neutral.200",
            cursor: "pointer",
            _hover: { bg: "neutral.50" },
          })}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending || !url.trim()}
          className={css({
            px: "16px",
            py: "10px",
            borderRadius: "8px",
            bg: "brand.500",
            fontSize: "14px",
            fontWeight: "600",
            color: "white",
            border: "none",
            cursor: "pointer",
            _hover: { bg: "brand.600" },
            _disabled: { opacity: 0.5, cursor: "default" },
          })}
        >
          {isPending ? "Importing..." : "Import recipe"}
        </button>
      </div>
    </form>
  );
}

function ManualRecipeForm({ onClose }: { onClose: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [instructions, setInstructions] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [cookTime, setCookTime] = useState("");
  const [totalTime, setTotalTime] = useState("");
  const [recipeYield, setRecipeYield] = useState("");
  const [sourceBook, setSourceBook] = useState("");
  const [sourcePage, setSourcePage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    startTransition(async () => {
      await createRecipeAction({
        name: name.trim(),
        description: description.trim(),
        ingredients,
        instructions,
        prepTime,
        cookTime,
        totalTime,
        recipeYield,
        sourceBook: sourceBook.trim(),
        sourcePage: sourcePage.trim(),
      });
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div
        className={css({
          px: "24px",
          py: "20px",
          overflowY: "auto",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        })}
      >
        {/* Book source */}
        <div
          className={css({
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: "12px",
          })}
        >
          <div>
            <label className={labelStyles}>Book</label>
            <input
              type="text"
              value={sourceBook}
              onChange={(e) => setSourceBook(e.target.value)}
              placeholder="e.g. Ottolenghi Simple"
              autoFocus
              className={inputStyles}
            />
          </div>
          <div>
            <label className={labelStyles}>Page</label>
            <input
              type="text"
              value={sourcePage}
              onChange={(e) => setSourcePage(e.target.value)}
              placeholder="42"
              className={css({
                w: "80px",
                fontSize: "14px",
                px: "12px",
                py: "10px",
                border: "1px solid",
                borderColor: "neutral.200",
                borderRadius: "8px",
                color: "neutral.800",
                _focus: { outline: "none", borderColor: "brand.400" },
                _placeholder: { color: "neutral.400" },
              })}
            />
          </div>
        </div>

        {/* Name */}
        <div>
          <label className={labelStyles}>
            Name <span className={css({ color: "brand.500" })}>*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Recipe name"
            required
            className={inputStyles}
          />
        </div>

        {/* Description */}
        <div>
          <label className={labelStyles}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short description..."
            rows={2}
            className={textareaStyles}
          />
        </div>

        {/* Time row */}
        <div
          className={css({
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
            sm: { gridTemplateColumns: "1fr 1fr 1fr 1fr" },
          })}
        >
          <div>
            <label className={labelStyles}>Prep time</label>
            <input
              type="text"
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              placeholder="15 min"
              className={inputStyles}
            />
          </div>
          <div>
            <label className={labelStyles}>Cook time</label>
            <input
              type="text"
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              placeholder="30 min"
              className={inputStyles}
            />
          </div>
          <div>
            <label className={labelStyles}>Total time</label>
            <input
              type="text"
              value={totalTime}
              onChange={(e) => setTotalTime(e.target.value)}
              placeholder="45 min"
              className={inputStyles}
            />
          </div>
          <div>
            <label className={labelStyles}>Servings</label>
            <input
              type="text"
              value={recipeYield}
              onChange={(e) => setRecipeYield(e.target.value)}
              placeholder="4"
              className={inputStyles}
            />
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <label className={labelStyles}>Ingredients</label>
          <textarea
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            placeholder={"One ingredient per line\n200g flour\n2 eggs\n100ml milk"}
            rows={5}
            className={textareaStyles}
          />
        </div>

        {/* Instructions */}
        <div>
          <label className={labelStyles}>Instructions</label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder={"One step per line\nMix the dry ingredients\nAdd the wet ingredients\nBake at 180C for 25 minutes"}
            rows={5}
            className={textareaStyles}
          />
        </div>
      </div>

      {/* Footer */}
      <div
        className={css({
          px: "24px",
          py: "16px",
          borderTop: "1px solid",
          borderColor: "neutral.100",
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
        })}
      >
        <button
          type="button"
          onClick={onClose}
          className={css({
            px: "16px",
            py: "10px",
            borderRadius: "8px",
            bg: "transparent",
            fontSize: "14px",
            fontWeight: "500",
            color: "neutral.500",
            border: "1px solid",
            borderColor: "neutral.200",
            cursor: "pointer",
            _hover: { bg: "neutral.50" },
          })}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending || !name.trim()}
          className={css({
            px: "16px",
            py: "10px",
            borderRadius: "8px",
            bg: "brand.500",
            fontSize: "14px",
            fontWeight: "600",
            color: "white",
            border: "none",
            cursor: "pointer",
            _hover: { bg: "brand.600" },
            _disabled: { opacity: 0.5, cursor: "default" },
          })}
        >
          {isPending ? "Creating..." : "Create recipe"}
        </button>
      </div>
    </form>
  );
}

function PhotoImportForm({ onClose }: { onClose: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;
    setFiles((prev) => [...prev, ...selected]);
    // Generate previews
    selected.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreviews((prev) => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (files.length === 0) return;
    setError("");

    startTransition(async () => {
      try {
        const formData = new FormData();
        files.forEach((file) => formData.append("images", file));
        await importRecipeFromImageAction(formData);
      } catch {
        setError("Failed to scan recipe. Make sure the image shows a clear recipe with readable text.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div
        className={css({
          px: "24px",
          py: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        })}
      >
        {/* Drop zone / file input */}
        <label
          className={css({
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            py: "32px",
            px: "16px",
            border: "2px dashed",
            borderColor: "neutral.200",
            borderRadius: "12px",
            cursor: "pointer",
            transition: "all 0.15s",
            _hover: { borderColor: "brand.300", bg: "brand.50" },
          })}
        >
          <div
            className={css({
              w: "48px",
              h: "48px",
              borderRadius: "12px",
              bg: "brand.50",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "brand.500",
            })}
          >
            <CameraIcon />
          </div>
          <div className={css({ textAlign: "center" })}>
            <p className={css({ fontSize: "14px", fontWeight: "600", color: "neutral.700" })}>
              {files.length > 0 ? "Add more photos" : "Take or choose a photo"}
            </p>
            <p className={css({ fontSize: "12px", color: "neutral.400", mt: "2px" })}>
              Photo of a recipe page, card, or handwritten recipe
            </p>
          </div>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={handleFiles}
            className={css({ display: "none" })}
          />
        </label>

        {/* Previews */}
        {previews.length > 0 && (
          <div
            className={css({
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))",
              gap: "8px",
            })}
          >
            {previews.map((src, i) => (
              <div
                key={i}
                className={css({
                  position: "relative",
                  borderRadius: "8px",
                  overflow: "hidden",
                  aspectRatio: "1",
                })}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Photo ${i + 1}`}
                  className={css({
                    w: "100%",
                    h: "100%",
                    objectFit: "cover",
                  })}
                />
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className={css({
                    position: "absolute",
                    top: "4px",
                    right: "4px",
                    w: "20px",
                    h: "20px",
                    borderRadius: "50%",
                    bg: "rgba(0,0,0,0.6)",
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    lineHeight: 1,
                    _hover: { bg: "rgba(0,0,0,0.8)" },
                  })}
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className={css({ fontSize: "13px", color: "red.500" })}>{error}</p>
        )}

        {isPending && (
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "8px",
              px: "12px",
              py: "10px",
              bg: "brand.50",
              borderRadius: "8px",
            })}
          >
            <div
              className={css({
                w: "16px",
                h: "16px",
                border: "2px solid",
                borderColor: "brand.200",
                borderTopColor: "brand.500",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              })}
            />
            <p className={css({ fontSize: "13px", color: "brand.700", fontWeight: "500" })}>
              Scanning recipe with AI...
            </p>
          </div>
        )}
      </div>
      <div
        className={css({
          px: "24px",
          py: "16px",
          borderTop: "1px solid",
          borderColor: "neutral.100",
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
        })}
      >
        <button
          type="button"
          onClick={onClose}
          className={css({
            px: "16px",
            py: "10px",
            borderRadius: "8px",
            bg: "transparent",
            fontSize: "14px",
            fontWeight: "500",
            color: "neutral.500",
            border: "1px solid",
            borderColor: "neutral.200",
            cursor: "pointer",
            _hover: { bg: "neutral.50" },
          })}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending || files.length === 0}
          className={css({
            px: "16px",
            py: "10px",
            borderRadius: "8px",
            bg: "brand.500",
            fontSize: "14px",
            fontWeight: "600",
            color: "white",
            border: "none",
            cursor: "pointer",
            _hover: { bg: "brand.600" },
            _disabled: { opacity: 0.5, cursor: "default" },
          })}
        >
          {isPending ? "Scanning..." : "Scan recipe"}
        </button>
      </div>
    </form>
  );
}

function CameraIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
