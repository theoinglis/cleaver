import Link from "next/link";
import { notFound } from "next/navigation";
import { css } from "styled-system/css";
import { getCookbook, getRecipesByFilter } from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { RecipeSearch } from "@/components/recipe-search";

export default async function CookbookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await initMealieAuth();

  let cookbook;
  try {
    cookbook = await getCookbook(id);
  } catch {
    notFound();
  }

  const { items: recipes, total } = cookbook.queryFilterString
    ? await getRecipesByFilter(cookbook.queryFilterString, 1, -1)
    : { items: [], total: 0 };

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
      <Link
        href="/cookbooks"
        className={css({
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "14px",
          fontWeight: "500",
          color: "neutral.500",
          mb: "20px",
          _hover: { color: "neutral.700" },
        })}
      >
        &larr; All cookbooks
      </Link>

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
        {cookbook.name}
      </h1>
      {cookbook.description && (
        <p
          className={css({
            fontSize: "15px",
            color: "neutral.500",
            mb: "8px",
          })}
        >
          {cookbook.description}
        </p>
      )}
      <p
        className={css({
          fontSize: "15px",
          color: "neutral.500",
          mb: "28px",
        })}
      >
        {total} {total === 1 ? "recipe" : "recipes"}
      </p>

      {recipes.length > 0 ? (
        <RecipeSearch recipes={recipes} />
      ) : (
        <p
          className={css({
            fontSize: "15px",
            color: "neutral.400",
            fontStyle: "italic",
            textAlign: "center",
            py: "40px",
          })}
        >
          No recipes in this cookbook yet.
        </p>
      )}
    </main>
  );
}
