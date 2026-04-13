import Link from "next/link";
import { css } from "styled-system/css";
import { getCookbooks, getRecipesByFilter, getRecipeImageUrl } from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { Cookbook, RecipeSummary } from "@/lib/types";

// Fetch recipes for a cookbook (just enough for count + thumbnail previews)
async function getCookbookRecipes(
  cookbook: Cookbook
): Promise<{ total: number; previews: RecipeSummary[] }> {
  if (!cookbook.queryFilterString) return { total: 0, previews: [] };
  try {
    const { items, total } = await getRecipesByFilter(
      cookbook.queryFilterString,
      1,
      8
    );
    // Prefer recipes with images for previews
    const withImages = items.filter((r) => r.image);
    const previews = withImages.length > 0 ? withImages.slice(0, 4) : items.slice(0, 4);
    return { total, previews };
  } catch {
    return { total: 0, previews: [] };
  }
}

export default async function CookbooksPage() {
  await initMealieAuth();
  const { items: cookbooks } = await getCookbooks();

  // Fetch recipe data for all cookbooks in parallel
  const cookbookData = await Promise.all(cookbooks.map(getCookbookRecipes));

  return (
    <main
      className={css({
        maxW: "1200px",
        mx: "auto",
        px: "24px",
        py: "36px",
        sm: { px: "40px", py: "48px" },
      })}
    >
      <h1
        className={css({
          fontSize: "28px",
          sm: { fontSize: "32px" },
          fontWeight: "700",
          letterSpacing: "-0.02em",
          color: "neutral.900",
          mb: "6px",
        })}
      >
        Cookbooks
      </h1>
      <p
        className={css({
          fontSize: "15px",
          color: "neutral.500",
          mb: "28px",
        })}
      >
        {cookbooks.length} {cookbooks.length === 1 ? "cookbook" : "cookbooks"}
      </p>

      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "20px",
          sm: { gridTemplateColumns: "repeat(2, 1fr)" },
          lg: { gridTemplateColumns: "repeat(3, 1fr)" },
        })}
      >
        {cookbooks.map((cookbook, i) => {
          const { total, previews } = cookbookData[i];

          return (
            <Link
              key={cookbook.id}
              href={`/cookbooks/${cookbook.id}`}
              className={css({
                display: "flex",
                flexDirection: "column",
                bg: "white",
                borderRadius: "16px",
                overflow: "hidden",
                shadow:
                  "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
                _hover: {
                  shadow:
                    "0 10px 25px rgba(0,0,0,0.1), 0 4px 10px rgba(0,0,0,0.06)",
                  transform: "translateY(-2px)",
                },
                transition: "all 0.25s ease",
              })}
            >
              {/* Recipe image previews */}
              {previews.length > 0 ? (
                <div
                  className={css({
                    display: "grid",
                    gridTemplateColumns:
                      previews.length >= 2 ? "1fr 1fr" : "1fr",
                    gap: "2px",
                    h: "140px",
                    overflow: "hidden",
                  })}
                >
                  {previews.slice(0, 4).map((recipe, j) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={recipe.id}
                      src={getRecipeImageUrl(recipe.id)}
                      alt=""
                      loading="lazy"
                      className={css({
                        w: "100%",
                        h: "100%",
                        objectFit: "cover",
                        bg: "neutral.100",
                        // Only show 3rd/4th images on 2+ row when we have 3+ previews
                        display:
                          j >= 2 && previews.length < 3 ? "none" : "block",
                      })}
                    />
                  ))}
                </div>
              ) : (
                <div
                  className={css({
                    h: "140px",
                    bg: "neutral.100",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "neutral.300",
                  })}
                >
                  <svg
                    width="40"
                    height="40"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                </div>
              )}

              {/* Cookbook info */}
              <div
                className={css({
                  px: "20px",
                  py: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                })}
              >
                <div
                  className={css({
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  })}
                >
                  <h2
                    className={css({
                      fontSize: "18px",
                      fontWeight: "600",
                      color: "neutral.900",
                    })}
                  >
                    {cookbook.name}
                  </h2>
                  <span
                    className={css({
                      fontSize: "13px",
                      color: "neutral.400",
                      flexShrink: 0,
                    })}
                  >
                    {total} {total === 1 ? "recipe" : "recipes"}
                  </span>
                </div>
                {cookbook.description && (
                  <p
                    className={css({
                      fontSize: "14px",
                      color: "neutral.500",
                      lineClamp: 2,
                      lineHeight: "1.5",
                    })}
                  >
                    {cookbook.description}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {cookbooks.length === 0 && (
        <p
          className={css({
            fontSize: "15px",
            color: "neutral.400",
            fontStyle: "italic",
            textAlign: "center",
            py: "40px",
          })}
        >
          No cookbooks yet.
        </p>
      )}
    </main>
  );
}
