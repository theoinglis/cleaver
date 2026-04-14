"use client";

import { useMemo, useState } from "react";
import { css } from "styled-system/css";
import { RecipeSummary } from "@/lib/types";
import { RecipeCard } from "@/components/recipe-card";
import { StaggerContainer, StaggerItem } from "@/components/motion";

type SortOption =
  | "dateAdded-desc"
  | "dateAdded-asc"
  | "dateUpdated-desc"
  | "name-asc"
  | "name-desc"
  | "rating-desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "dateAdded-desc", label: "Newest first" },
  { value: "dateAdded-asc", label: "Oldest first" },
  { value: "dateUpdated-desc", label: "Recently updated" },
  { value: "name-asc", label: "A → Z" },
  { value: "name-desc", label: "Z → A" },
  { value: "rating-desc", label: "Highest rated" },
];

const pillBase = css({
  fontSize: "13px",
  fontWeight: "500",
  px: "12px",
  py: "5px",
  borderRadius: "999px",
  border: "1px solid",
  cursor: "pointer",
  whiteSpace: "nowrap",
  transition: "all 0.15s ease",
});

const pillInactive = css({
  bg: "white",
  borderColor: "neutral.200",
  color: "neutral.600",
  _hover: { borderColor: "neutral.300", bg: "neutral.50" },
});

const pillActive = css({
  bg: "brand.500",
  borderColor: "brand.500",
  color: "white",
  _hover: { bg: "brand.600", borderColor: "brand.600" },
});

function sortRecipes(recipes: RecipeSummary[], sort: SortOption): RecipeSummary[] {
  const sorted = [...recipes];
  switch (sort) {
    case "dateAdded-desc":
      return sorted.sort(
        (a, b) =>
          new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()
      );
    case "dateAdded-asc":
      return sorted.sort(
        (a, b) =>
          new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime()
      );
    case "dateUpdated-desc":
      return sorted.sort(
        (a, b) =>
          new Date(b.dateUpdated).getTime() -
          new Date(a.dateUpdated).getTime()
      );
    case "name-asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "name-desc":
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    case "rating-desc":
      return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    default:
      return sorted;
  }
}

export function RecipeSearch({
  recipes,
  favouriteIds = [],
}: {
  recipes: RecipeSummary[];
  favouriteIds?: string[];
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("dateAdded-desc");
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    new Set()
  );
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [showFavourites, setShowFavourites] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);

  const favouriteSet = useMemo(
    () => new Set(favouriteIds),
    [favouriteIds]
  );

  // Extract unique categories and tags with counts, sorted by frequency
  const { categories, tags } = useMemo(() => {
    const catCounts = new Map<string, number>();
    const tagCounts = new Map<string, number>();

    for (const r of recipes) {
      r.recipeCategory?.forEach((c) =>
        catCounts.set(c.name, (catCounts.get(c.name) || 0) + 1)
      );
      r.tags?.forEach((t) =>
        tagCounts.set(t.name, (tagCounts.get(t.name) || 0) + 1)
      );
    }

    const sortByCount = (a: [string, number], b: [string, number]) =>
      b[1] - a[1];

    return {
      categories: Array.from(catCounts.entries()).sort(sortByCount),
      tags: Array.from(tagCounts.entries()).sort(sortByCount),
    };
  }, [recipes]);

  const toggleCategory = (name: string) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const toggleTag = (name: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const hasFilters =
    query.trim() ||
    selectedCategories.size > 0 ||
    selectedTags.size > 0 ||
    showFavourites;

  const filtered = useMemo(() => {
    let result = recipes;

    if (showFavourites) {
      result = result.filter((r) => favouriteSet.has(r.id));
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q)
      );
    }

    if (selectedCategories.size > 0) {
      result = result.filter((r) =>
        r.recipeCategory?.some((c) => selectedCategories.has(c.name))
      );
    }

    if (selectedTags.size > 0) {
      result = result.filter((r) =>
        r.tags?.some((t) => selectedTags.has(t.name))
      );
    }

    return sortRecipes(result, sort);
  }, [recipes, query, selectedCategories, selectedTags, showFavourites, favouriteSet, sort]);

  const clearAll = () => {
    setQuery("");
    setSelectedCategories(new Set());
    setSelectedTags(new Set());
    setShowFavourites(false);
  };

  const VISIBLE_LIMIT = 8;
  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, VISIBLE_LIMIT);
  const visibleTags = showAllTags ? tags : tags.slice(0, VISIBLE_LIMIT);

  return (
    <>
      {/* Search + Sort row */}
      <div
        className={css({
          display: "flex",
          gap: "12px",
          mb: "16px",
          flexDirection: "column",
          sm: { flexDirection: "row" },
        })}
      >
        <div className={css({ position: "relative", flex: 1 })}>
          <SearchIcon />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipes..."
            className={css({
              w: "100%",
              h: "44px",
              pl: "42px",
              pr: "16px",
              fontSize: "15px",
              bg: "white",
              border: "1px solid",
              borderColor: "neutral.200",
              borderRadius: "12px",
              color: "neutral.900",
              outline: "none",
              transition: "border-color 0.15s ease, box-shadow 0.15s ease",
              _placeholder: { color: "neutral.400" },
              _focus: {
                borderColor: "brand.400",
                boxShadow: "0 0 0 3px rgba(194,65,12,0.1)",
              },
            })}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className={css({
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                w: "20px",
                h: "20px",
                borderRadius: "50%",
                bg: "neutral.200",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "neutral.500",
                fontSize: "12px",
                lineHeight: 1,
                _hover: { bg: "neutral.300" },
              })}
            >
              ✕
            </button>
          )}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          className={css({
            h: "44px",
            px: "14px",
            fontSize: "14px",
            bg: "white",
            border: "1px solid",
            borderColor: "neutral.200",
            borderRadius: "12px",
            color: "neutral.700",
            outline: "none",
            cursor: "pointer",
            appearance: "none",
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23999%27 stroke-width=%272%27%3E%3Cpolyline points=%276 9 12 15 18 9%27/%3E%3C/svg%3E")',
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 12px center",
            pr: "36px",
            minW: "160px",
            transition: "border-color 0.15s ease",
            _focus: {
              borderColor: "brand.400",
              boxShadow: "0 0 0 3px rgba(194,65,12,0.1)",
            },
          })}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Favourites filter */}
      {favouriteIds.length > 0 && (
        <div className={css({ mb: "12px" })}>
          <div
            className={css({
              display: "flex",
              flexWrap: "wrap",
              gap: "6px",
            })}
          >
            <button
              onClick={() => setShowFavourites(!showFavourites)}
              className={`${pillBase} ${
                showFavourites ? pillActive : pillInactive
              }`}
            >
              <span className={css({ mr: "4px" })}>
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill={showFavourites ? "white" : "#ef4444"}
                  stroke={showFavourites ? "white" : "#ef4444"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ display: "inline", verticalAlign: "middle", marginTop: "-2px" }}
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </span>
              Favourites
              <span
                className={css({
                  ml: "4px",
                  opacity: 0.6,
                  fontSize: "12px",
                })}
              >
                {favouriteIds.length}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Category filters */}
      {categories.length > 0 && (
        <div className={css({ mb: "12px" })}>
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "8px",
              mb: "8px",
            })}
          >
            <span
              className={css({
                fontSize: "12px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "neutral.400",
                flexShrink: 0,
              })}
            >
              Category
            </span>
          </div>
          <div
            className={css({
              display: "flex",
              flexWrap: "wrap",
              gap: "6px",
            })}
          >
            {visibleCategories.map(([name, count]) => (
              <button
                key={name}
                onClick={() => toggleCategory(name)}
                className={`${pillBase} ${
                  selectedCategories.has(name) ? pillActive : pillInactive
                }`}
              >
                {name}
                <span
                  className={css({
                    ml: "4px",
                    opacity: 0.6,
                    fontSize: "12px",
                  })}
                >
                  {count}
                </span>
              </button>
            ))}
            {categories.length > VISIBLE_LIMIT && (
              <button
                onClick={() => setShowAllCategories(!showAllCategories)}
                className={css({
                  fontSize: "13px",
                  color: "brand.500",
                  bg: "transparent",
                  border: "none",
                  cursor: "pointer",
                  px: "8px",
                  py: "5px",
                  fontWeight: "500",
                  _hover: { color: "brand.700" },
                })}
              >
                {showAllCategories
                  ? "Show less"
                  : `+${categories.length - VISIBLE_LIMIT} more`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tag filters */}
      {tags.length > 0 && (
        <div className={css({ mb: "20px" })}>
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "8px",
              mb: "8px",
            })}
          >
            <span
              className={css({
                fontSize: "12px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "neutral.400",
                flexShrink: 0,
              })}
            >
              Tags
            </span>
          </div>
          <div
            className={css({
              display: "flex",
              flexWrap: "wrap",
              gap: "6px",
            })}
          >
            {visibleTags.map(([name, count]) => (
              <button
                key={name}
                onClick={() => toggleTag(name)}
                className={`${pillBase} ${
                  selectedTags.has(name) ? pillActive : pillInactive
                }`}
              >
                {name}
                <span
                  className={css({
                    ml: "4px",
                    opacity: 0.6,
                    fontSize: "12px",
                  })}
                >
                  {count}
                </span>
              </button>
            ))}
            {tags.length > VISIBLE_LIMIT && (
              <button
                onClick={() => setShowAllTags(!showAllTags)}
                className={css({
                  fontSize: "13px",
                  color: "brand.500",
                  bg: "transparent",
                  border: "none",
                  cursor: "pointer",
                  px: "8px",
                  py: "5px",
                  fontWeight: "500",
                  _hover: { color: "brand.700" },
                })}
              >
                {showAllTags
                  ? "Show less"
                  : `+${tags.length - VISIBLE_LIMIT} more`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results info */}
      {hasFilters && (
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: "16px",
          })}
        >
          <p className={css({ fontSize: "14px", color: "neutral.400" })}>
            {filtered.length} {filtered.length === 1 ? "recipe" : "recipes"}
            {query && (
              <>
                {" for "}&ldquo;{query}&rdquo;
              </>
            )}
          </p>
          <button
            onClick={clearAll}
            className={css({
              fontSize: "13px",
              color: "brand.500",
              bg: "transparent",
              border: "none",
              cursor: "pointer",
              fontWeight: "500",
              _hover: { color: "brand.700" },
            })}
          >
            Clear all
          </button>
        </div>
      )}

      {/* Recipe grid */}
      <StaggerContainer
        key={`${sort}-${query}-${[...selectedCategories].join()}-${[...selectedTags].join()}-${showFavourites}`}
        className={css({
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "24px",
          sm: { gridTemplateColumns: "repeat(2, 1fr)" },
          lg: { gridTemplateColumns: "repeat(3, 1fr)" },
        })}
        stagger={0.03}
        delay={0.05}
      >
        {filtered.map((recipe) => (
          <StaggerItem key={recipe.id}>
            <RecipeCard
              recipe={recipe}
              isFavourite={favouriteSet.has(recipe.id)}
            />
          </StaggerItem>
        ))}
      </StaggerContainer>

      {filtered.length === 0 && hasFilters && (
        <p
          className={css({
            fontSize: "15px",
            color: "neutral.400",
            textAlign: "center",
            py: "40px",
          })}
        >
          No recipes match your filters.
        </p>
      )}
    </>
  );
}

function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={css({
        position: "absolute",
        left: "14px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "neutral.400",
        pointerEvents: "none",
      })}
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
