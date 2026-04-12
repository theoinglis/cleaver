import { css } from "styled-system/css";
import { getRecipes } from "@/lib/mealie";
import { RecipeCard } from "@/components/recipe-card";

export default async function RecipesPage() {
  const { items: recipes } = await getRecipes(1, 50);

  return (
    <main
      className={css({
        maxW: "1200px",
        mx: "auto",
        px: "20px",
        py: "32px",
      })}
    >
      <h1
        className={css({
          fontSize: "32px",
          fontWeight: "700",
          letterSpacing: "-0.02em",
          color: "neutral.900",
          mb: "8px",
        })}
      >
        Recipes
      </h1>
      <p
        className={css({
          fontSize: "16px",
          color: "neutral.500",
          mb: "32px",
        })}
      >
        {recipes.length} recipes in your collection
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
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </main>
  );
}
