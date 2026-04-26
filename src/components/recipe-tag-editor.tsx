"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { css } from "styled-system/css";
import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  offset,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react";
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

/**
 * Returns true when the viewport is at or below `maxWidthPx`. Updates on
 * resize. Used to switch between an anchored dropdown and a bottom sheet.
 */
function useIsMobile(maxWidthPx = 640) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${maxWidthPx}px)`);
    // Initial sync — `setState in effect` is intended here so the value
    // reflects the actual viewport on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [maxWidthPx]);
  return isMobile;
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
  const isMobile = useIsMobile();

  // Floating UI: anchor the popover to the Add button. On mobile we still use
  // the same hooks (for click/dismiss handlers) but render the popup as a
  // bottom sheet via FloatingPortal, ignoring the computed position.
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(6),
      flip({ padding: 12 }),
      shift({ padding: 12 }),
      size({
        padding: 12,
        apply({ availableHeight, elements }) {
          // Cap the dropdown height so the list scrolls instead of pushing
          // off-screen.
          Object.assign(elements.floating.style, {
            maxHeight: `${Math.max(160, Math.min(360, availableHeight))}px`,
          });
        },
      }),
    ],
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "dialog" });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  // Reset the search field whenever the popover closes.
  useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  const selectedIds = useMemo(() => new Set(items.map((i) => i.id)), [items]);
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
    const newItems = [
      ...items,
      { id: item.id, name: item.name, slug: item.slug },
    ];
    save(newItems);
    setSearch("");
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
    <div>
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
          ref={refs.setReference}
          {...getReferenceProps()}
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
        <FloatingPortal>
          {isMobile ? (
            // Mobile: bottom sheet. We dim the page and slide the panel from
            // the bottom edge so it's always reachable on a tall page.
            <FloatingFocusManager context={context} modal>
              <>
                <div
                  className={css({
                    position: "fixed",
                    inset: 0,
                    bg: "rgba(0,0,0,0.35)",
                    zIndex: 90,
                  })}
                  onClick={() => setOpen(false)}
                />
                <div
                  // eslint-disable-next-line react-hooks/refs
                  ref={refs.setFloating}
                  {...getFloatingProps()}
                  className={css({
                    position: "fixed",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    bg: "white",
                    borderTopLeftRadius: "16px",
                    borderTopRightRadius: "16px",
                    shadow: "0 -8px 32px rgba(0,0,0,0.18)",
                    zIndex: 100,
                    pb: "env(safe-area-inset-bottom, 0px)",
                    maxH: "75vh",
                    display: "flex",
                    flexDirection: "column",
                    animation: "slideUp 0.18s ease-out",
                  })}
                  // Floating UI sets inline styles on the floating element;
                  // override its computed position with our fixed layout.
                  style={{
                    position: "fixed",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    top: "auto",
                    transform: "none",
                    width: "auto",
                    maxHeight: "75vh",
                  }}
                >
                  <div
                    aria-hidden
                    className={css({
                      w: "36px",
                      h: "4px",
                      bg: "neutral.200",
                      borderRadius: "999px",
                      mx: "auto",
                      mt: "8px",
                      mb: "4px",
                    })}
                  />
                  <PopupContent
                    label={label}
                    search={search}
                    setSearch={setSearch}
                    filtered={filtered}
                    canCreate={canCreate}
                    onAdd={addItem}
                    onCreate={handleCreate}
                    onClose={() => setOpen(false)}
                    mobile
                  />
                </div>
              </>
            </FloatingFocusManager>
          ) : (
            <FloatingFocusManager context={context} modal={false}>
              <div
                // eslint-disable-next-line react-hooks/refs
                ref={refs.setFloating}
                style={floatingStyles}
                {...getFloatingProps()}
                className={css({
                  w: "260px",
                  bg: "white",
                  borderRadius: "10px",
                  shadow:
                    "0 4px 20px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08)",
                  border: "1px solid",
                  borderColor: "neutral.200",
                  zIndex: 100,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                })}
              >
                <PopupContent
                  label={label}
                  search={search}
                  setSearch={setSearch}
                  filtered={filtered}
                  canCreate={canCreate}
                  onAdd={addItem}
                  onCreate={handleCreate}
                  onClose={() => setOpen(false)}
                />
              </div>
            </FloatingFocusManager>
          )}
        </FloatingPortal>
      )}
    </div>
  );
}

function PopupContent({
  label,
  search,
  setSearch,
  filtered,
  canCreate,
  onAdd,
  onCreate,
  onClose,
  mobile = false,
}: {
  label: string;
  search: string;
  setSearch: (s: string) => void;
  filtered: CategoryOrTag[];
  canCreate: boolean;
  onAdd: (item: CategoryOrTag) => void;
  onCreate: () => void;
  onClose: () => void;
  mobile?: boolean;
}) {
  return (
    <>
      <div
        className={css({
          p: mobile ? "12px 16px" : "8px",
          borderBottom: "1px solid",
          borderColor: "neutral.100",
        })}
      >
        <input
          autoFocus
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && canCreate) {
              onCreate();
            } else if (e.key === "Enter" && filtered.length === 1) {
              onAdd(filtered[0]);
            } else if (e.key === "Escape") {
              onClose();
            }
          }}
          placeholder={`Search ${label.toLowerCase()}...`}
          className={css({
            w: "100%",
            border: mobile ? "1px solid" : "none",
            borderColor: mobile ? "neutral.200" : undefined,
            borderRadius: mobile ? "8px" : 0,
            outline: "none",
            fontSize: mobile ? "15px" : "13px",
            color: "neutral.800",
            py: mobile ? "8px" : "4px",
            px: mobile ? "10px" : "4px",
            _placeholder: { color: "neutral.400" },
            _focus: mobile
              ? { borderColor: "brand.400" }
              : undefined,
          })}
        />
      </div>
      <div
        className={css({
          flex: 1,
          minH: 0,
          overflowY: "auto",
          py: "4px",
        })}
      >
        {filtered.map((item) => (
          <button
            key={item.id}
            onClick={() => onAdd(item)}
            className={css({
              display: "block",
              w: "100%",
              textAlign: "left",
              px: mobile ? "16px" : "12px",
              py: mobile ? "12px" : "8px",
              fontSize: mobile ? "15px" : "13px",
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
            onClick={onCreate}
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "6px",
              w: "100%",
              textAlign: "left",
              px: mobile ? "16px" : "12px",
              py: mobile ? "12px" : "8px",
              fontSize: mobile ? "15px" : "13px",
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
              px: mobile ? "16px" : "12px",
              py: mobile ? "12px" : "8px",
              fontSize: mobile ? "15px" : "13px",
              color: "neutral.400",
            })}
          >
            No {label.toLowerCase()} found
          </div>
        )}
      </div>
    </>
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
