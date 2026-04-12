import Link from "next/link";
import { notFound } from "next/navigation";
import { css } from "styled-system/css";
import { getRecipe, getRecipeImageUrl } from "@/lib/mealie";
import { formatDuration } from "@/lib/format";

export default async function RecipePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let recipe;
  try {
    recipe = await getRecipe(slug);
  } catch {
    notFound();
  }

  const imageUrl = getRecipeImageUrl(recipe.id);

  const metaItems = [
    { label: "Prep", value: formatDuration(recipe.prepTime) },
    { label: "Cook", value: formatDuration(recipe.cookTime || recipe.performTime) },
    { label: "Total", value: formatDuration(recipe.totalTime) },
    { label: "Servings", value: recipe.recipeYield },
  ].filter((item) => item.value);

  return (
    <main>
      {/* Hero */}
      <div
        className={css({
          position: "relative",
          h: "400px",
          sm: { h: "500px" },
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
            bg: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)",
          })}
        />
        <div
          className={css({
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            p: "24px",
            sm: { p: "40px" },
            maxW: "1200px",
            mx: "auto",
          })}
        >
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
              mb: "12px",
              _hover: { opacity: 1 },
            })}
          >
            <ArrowLeftIcon /> Back to recipes
          </Link>
          <h1
            className={css({
              fontSize: "32px",
              sm: { fontSize: "42px" },
              fontWeight: "700",
              color: "white",
              lineHeight: "1.15",
              letterSpacing: "-0.02em",
              textShadow: "0 2px 8px rgba(0,0,0,0.3)",
            })}
          >
            {recipe.name}
          </h1>
          {recipe.description && (
            <p
              className={css({
                fontSize: "16px",
                color: "rgba(255,255,255,0.85)",
                mt: "8px",
                maxW: "600px",
                lineHeight: "1.5",
              })}
            >
              {recipe.description}
            </p>
          )}
        </div>
      </div>

      <div
        className={css({
          maxW: "900px",
          mx: "auto",
          px: "20px",
          py: "32px",
        })}
      >
        {/* Meta bar */}
        {metaItems.length > 0 && (
          <div
            className={css({
              display: "flex",
              gap: "24px",
              flexWrap: "wrap",
              pb: "24px",
              mb: "32px",
              borderBottom: "1px solid",
              borderColor: "neutral.200",
            })}
          >
            {metaItems.map((item) => (
              <div key={item.label}>
                <div
                  className={css({
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "neutral.400",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    mb: "2px",
                  })}
                >
                  {item.label}
                </div>
                <div
                  className={css({
                    fontSize: "18px",
                    fontWeight: "600",
                    color: "neutral.800",
                  })}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        )}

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
                  py: "4px",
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
                  py: "4px",
                  borderRadius: "999px",
                })}
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

        <div
          className={css({
            display: "grid",
            gap: "40px",
            lg: { gridTemplateColumns: "280px 1fr", gap: "60px" },
          })}
        >
          {/* Ingredients */}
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
                gap: "0",
              })}
            >
              {recipe.recipeIngredient?.map((ing, i) => (
                <li
                  key={ing.referenceId || i}
                  className={css({
                    py: "10px",
                    borderBottom: "1px solid",
                    borderColor: "neutral.100",
                    fontSize: "15px",
                    color: "neutral.700",
                    lineHeight: "1.4",
                  })}
                >
                  {ing.display || ing.originalText || ing.note}
                </li>
              ))}
            </ul>
          </section>

          {/* Instructions */}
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
              Instructions
            </h2>
            <ol
              className={css({
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              })}
            >
              {recipe.recipeInstructions?.map((step, i) => (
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
                  <div>
                    {step.title && (
                      <h3
                        className={css({
                          fontSize: "16px",
                          fontWeight: "600",
                          color: "neutral.800",
                          mb: "4px",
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
        </div>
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
