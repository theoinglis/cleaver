import Link from "next/link";
import { notFound } from "next/navigation";
import { css } from "styled-system/css";
import { getRecipe, getRecipeImageUrl, getShoppingLists } from "@/lib/mealie";
import { formatDuration } from "@/lib/format";
import { Recipe } from "@/lib/types";
import { RecipeActions } from "@/components/recipe-actions";

function getServingsDisplay(recipe: Recipe): string | null {
  if (recipe.recipeYield) return recipe.recipeYield;
  if (recipe.recipeServings && recipe.recipeServings > 0)
    return String(recipe.recipeServings);
  if (recipe.recipeYieldQuantity && recipe.recipeYieldQuantity > 0)
    return String(recipe.recipeYieldQuantity);
  return null;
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
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let recipe: Recipe;
  try {
    recipe = await getRecipe(slug);
  } catch {
    notFound();
  }

  const { items: shoppingLists } = await getShoppingLists();

  const imageUrl = getRecipeImageUrl(recipe.id);
  const description = cleanDescription(recipe.description);
  const servings = getServingsDisplay(recipe);
  const hasIngredients = recipe.recipeIngredient?.length > 0;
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
      {/* Hero */}
      <div
        className={css({
          position: "relative",
          h: "360px",
          sm: { h: "440px" },
          overflow: "hidden",
        })}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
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
        {(recipe.recipeCategory?.length > 0 || recipe.tags?.length > 0) && (
          <div
            className={css({
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
              mb: "32px",
            })}
          >
            {recipe.recipeCategory?.map((cat) => (
              <span
                key={cat.id}
                className={css({
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "brand.700",
                  bg: "brand.50",
                  px: "12px",
                  py: "5px",
                  borderRadius: "999px",
                })}
              >
                {cat.name}
              </span>
            ))}
            {recipe.tags?.map((tag) => (
              <span
                key={tag.id}
                className={css({
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "neutral.600",
                  bg: "neutral.100",
                  px: "12px",
                  py: "5px",
                  borderRadius: "999px",
                })}
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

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
                Ingredients
              </h2>
              <ul
                className={css({
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                })}
              >
                {recipe.recipeIngredient.map((ing, i) => (
                  <li
                    key={ing.referenceId || i}
                    className={css({
                      py: "10px",
                      borderBottom: "1px solid",
                      borderColor: "neutral.100",
                      fontSize: "15px",
                      color: "neutral.700",
                      lineHeight: "1.5",
                      _first: { pt: "0" },
                      _last: { borderBottom: "none" },
                    })}
                  >
                    {ing.display || ing.originalText || ing.note}
                  </li>
                ))}
              </ul>
            </section>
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
