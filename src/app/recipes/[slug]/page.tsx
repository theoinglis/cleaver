import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { css } from "styled-system/css";
import {
  getRecipe,
  getRecipeImageUrl,
  getShoppingLists,
  getCategories,
  getTags,
  getUserFavourites,
  parseIngredients,
} from "@/lib/mealie";
import { getCurrentUser } from "@/lib/auth";
import { initMealieAuth } from "@/lib/mealie-auth";
import { formatDuration } from "@/lib/format";
import { Recipe, RecipeIngredient } from "@/lib/types";
import { RecipeActions } from "@/components/recipe-actions";
import { StarRating } from "@/components/star-rating";
import { EditableStarRating } from "@/components/editable-star-rating";
import { RecipeTagEditor } from "@/components/recipe-tag-editor";
import { FavouriteButton } from "@/components/favourite-button";
import { RecipeScaler } from "@/components/recipe-scaler";
import { RecipePlaceholder } from "@/components/recipe-placeholder";
import { ImageSearchButton } from "@/components/image-search-button";
import { RecipeComments } from "@/components/recipe-comments";
import { WakeLock } from "@/components/wake-lock";

function getServingsDisplay(recipe: Recipe): string | null {
  if (recipe.recipeYield) return recipe.recipeYield;
  if (recipe.recipeServings && recipe.recipeServings > 0)
    return String(recipe.recipeServings);
  if (recipe.recipeYieldQuantity && recipe.recipeYieldQuantity > 0)
    return String(recipe.recipeYieldQuantity);
  return null;
}

/**
 * Run any ingredient that lacks a linked food through Mealie's NLP parser so
 * the UI can render structured rows (food name + amount) instead of falling
 * back to the raw original text. Each ingredient still carries its original
 * text so the per-row + global "show originals" toggle still works.
 */
async function enrichIngredients(
  ingredients: RecipeIngredient[]
): Promise<RecipeIngredient[]> {
  const unlinkedIdx: number[] = [];
  const unlinkedTexts: string[] = [];
  ingredients.forEach((ing, i) => {
    if (ing.food?.name) return;
    const text = ing.display || ing.note || ing.originalText || "";
    if (!text.trim()) return;
    unlinkedIdx.push(i);
    unlinkedTexts.push(text);
  });

  if (unlinkedTexts.length === 0) return ingredients;

  let parsed;
  try {
    parsed = await parseIngredients(unlinkedTexts);
  } catch {
    return ingredients;
  }

  const result = [...ingredients];
  unlinkedIdx.forEach((idx, n) => {
    const p = parsed[n];
    if (!p?.ingredient?.food) return;
    const original = result[idx];
    result[idx] = {
      ...original,
      food: { name: p.ingredient.food.name },
      unit: p.ingredient.unit ? { name: p.ingredient.unit.name } : null,
      quantity: p.ingredient.quantity ?? original.quantity,
      note: p.ingredient.note || "",
      // Preserve the unparsed text so the originals-toggle still has something
      // meaningful to show.
      originalText:
        original.originalText || original.display || original.note || "",
      disableAmount: false,
    };
  });
  return result;
}

function cleanDescription(desc: string | null): string | null {
  if (!desc) return null;
  // Strip trailing source/reference metadata from Samsung Food imports
  const cleaned = desc
    .replace(/\n\n?Source:[\s\S]*$/, "")
    .replace(/\n\n?Samsung reference:[\s\S]*$/, "")
    .trim();
  return cleaned || null;
}

export default async function RecipePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ servings?: string }>;
}) {
  const { slug } = await params;
  const { servings: servingsParam } = await searchParams;
  const initialServings = servingsParam ? parseFloat(servingsParam) : undefined;
  await initMealieAuth();

  let recipe: Recipe;
  try {
    recipe = await getRecipe(slug);
  } catch {
    notFound();
  }

  const user = await getCurrentUser();
  const [{ items: shoppingLists }, { items: allCategories }, { items: allTags }, favouriteIds] =
    await Promise.all([
      getShoppingLists(),
      getCategories(),
      getTags(),
      user ? getUserFavourites(user.id) : Promise.resolve([]),
    ]);

  const isFavourite = favouriteIds.includes(recipe.id);

  const hasImage = !!recipe.image;
  const imageUrl = hasImage ? getRecipeImageUrl(recipe.id) : null;
  const description = cleanDescription(recipe.description);
  const servings = getServingsDisplay(recipe);
  const numericServings =
    recipe.recipeServings && recipe.recipeServings > 0
      ? recipe.recipeServings
      : recipe.recipeYieldQuantity && recipe.recipeYieldQuantity > 0
        ? recipe.recipeYieldQuantity
        : 0;
  const enrichedIngredients = await enrichIngredients(
    recipe.recipeIngredient || []
  );
  const hasIngredients = enrichedIngredients.length > 0;
  const hasInstructions = recipe.recipeInstructions?.length > 0;

  const metaItems = [
    { label: "Prep", value: formatDuration(recipe.prepTime) || "—" },
    {
      label: "Cook",
      value: formatDuration(recipe.cookTime || recipe.performTime) || "—",
    },
    { label: "Total", value: formatDuration(recipe.totalTime) || "—" },
    { label: "Servings", value: servings || "—" },
  ];

  return (
    <main>
      <WakeLock />
      {/* Hero */}
      <div
        className={css({
          position: "relative",
          h: "360px",
          sm: { h: "440px" },
          overflow: "hidden",
        })}
      >
        <ViewTransition name={`recipe-image-${recipe.id}`}>
          <div className={css({ position: "absolute", inset: 0 })}>
            {hasImage ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl!}
                  alt={recipe.name}
                  className={css({
                    position: "absolute",
                    inset: 0,
                    w: "100%",
                    h: "100%",
                    objectFit: "cover",
                  })}
                />
                <div
                  className={css({
                    position: "absolute",
                    inset: 0,
                    bg: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)",
                  })}
                />
              </>
            ) : (
              <RecipePlaceholder name={recipe.name} />
            )}
          </div>
        </ViewTransition>
        <div
          className={css({
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            px: "24px",
            pb: "32px",
            sm: { px: "48px", pb: "40px" },
          })}
        >
          <div className={css({ maxW: "900px", mx: "auto" })}>
            <Link
              href="/recipes"
              className={css({
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                color: "white",
                fontSize: "14px",
                fontWeight: "500",
                opacity: 0.85,
                mb: "16px",
                _hover: { opacity: 1 },
              })}
            >
              <ArrowLeftIcon /> Back to recipes
            </Link>
            <ViewTransition name={`recipe-title-${recipe.id}`}>
              <h1
                className={css({
                  fontSize: "28px",
                  sm: { fontSize: "40px" },
                  fontWeight: "700",
                  color: "white",
                  lineHeight: "1.15",
                  letterSpacing: "-0.02em",
                  textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                })}
              >
                {recipe.name}
              </h1>
            </ViewTransition>
            <div className={css({ mt: "12px", display: "flex", alignItems: "center", gap: "12px" })}>
              <EditableStarRating
                slug={recipe.slug}
                rating={recipe.rating}
                size={24}
              />
              <FavouriteButton
                slug={recipe.slug}
                isFavourite={isFavourite}
                size={24}
                className={css({
                  color: "rgba(255,255,255,0.7)",
                  _hover: { color: "white" },
                })}
              />
              {!hasImage && (
                <ImageSearchButton
                  slug={recipe.slug}
                  recipeName={recipe.name}
                  variant="inline"
                  size={24}
                />
              )}
            </div>
            {description && (
              <p
                className={css({
                  fontSize: "15px",
                  sm: { fontSize: "16px" },
                  color: "rgba(255,255,255,0.85)",
                  mt: "10px",
                  maxW: "600px",
                  lineHeight: "1.5",
                  lineClamp: 3,
                })}
              >
                {description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <ViewTransition enter="slide-up" default="none">
      <div
        className={css({
          maxW: "900px",
          mx: "auto",
          px: "24px",
          py: "32px",
          sm: { px: "48px", py: "40px" },
        })}
      >
        {/* Meta bar */}

        <div
            className={css({
              display: "flex",
              gap: "32px",
              flexWrap: "wrap",
              py: "20px",
              px: "24px",
              mb: "32px",
              bg: "white",
              borderRadius: "12px",
              shadow:
                "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
            })}
          >
            {metaItems.map((item) => (
              <div key={item.label}>
                <div
                  className={css({
                    fontSize: "11px",
                    fontWeight: "600",
                    color: "neutral.400",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    mb: "4px",
                  })}
                >
                  {item.label}
                </div>
                <div
                  className={css({
                    fontSize: "17px",
                    fontWeight: "600",
                    color: "neutral.800",
                  })}
                >
                  {item.value}
                </div>
              </div>
            ))}
        </div>


        {/* Actions */}

        <RecipeActions
          recipeId={recipe.id}
          shoppingLists={shoppingLists.map((l) => ({ id: l.id, name: l.name }))}
        />


        {/* Categories / tags */}

        <div
          className={css({
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
            mb: "32px",
          })}
        >
          <RecipeTagEditor
            slug={recipe.slug}
            type="category"
            current={recipe.recipeCategory || []}
            available={allCategories}
          />
          <RecipeTagEditor
            slug={recipe.slug}
            type="tag"
            current={recipe.tags || []}
            available={allTags}
          />
        </div>


        {/* Ingredients & Instructions */}

        <div
          className={css({
            display: "grid",
            gap: "40px",
            lg: {
              gridTemplateColumns: hasInstructions ? "280px 1fr" : "1fr",
              gap: "60px",
            },
          })}
        >
          {/* Ingredients */}
          {hasIngredients && (
            <RecipeScaler
              slug={recipe.slug}
              ingredients={enrichedIngredients}
              baseServings={numericServings}
              initialServings={initialServings}
            />
          )}

          {/* Instructions */}
          {hasInstructions && (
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
                {recipe.recipeInstructions.map((step, i) => (
                  <li
                    key={step.id || i}
                    className={css({
                      display: "flex",
                      gap: "16px",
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
                      {i + 1}
                    </div>
                    <div className={css({ flex: 1, minW: 0 })}>
                      {step.title && (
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
                      <p
                        className={css({
                          fontSize: "15px",
                          lineHeight: "1.7",
                          color: "neutral.600",
                        })}
                      >
                        {step.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* No content fallback */}
          {!hasIngredients && !hasInstructions && (
            <p
              className={css({
                fontSize: "15px",
                color: "neutral.400",
                fontStyle: "italic",
              })}
            >
              No ingredients or instructions have been added to this recipe yet.
            </p>
          )}
        </div>


        {/* Comments */}
        {user && (
          <div className={css({ mt: "40px" })}>
            <RecipeComments
              slug={recipe.slug}
              recipeId={recipe.id}
              comments={recipe.comments || []}
              currentUserId={user.id}
            />
          </div>
        )}

        {/* Source link */}
        {recipe.orgURL && (
          <div
            className={css({
              mt: "40px",
              pt: "24px",
              borderTop: "1px solid",
              borderColor: "neutral.200",
            })}
          >
            <a
              href={recipe.orgURL}
              target="_blank"
              rel="noopener noreferrer"
              className={css({
                fontSize: "14px",
                color: "brand.600",
                fontWeight: "500",
                _hover: { color: "brand.700", textDecoration: "underline" },
              })}
            >
              View original source &rarr;
            </a>
          </div>
        )}
      </div>
      </ViewTransition>
    </main>
  );
}

function ArrowLeftIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}
