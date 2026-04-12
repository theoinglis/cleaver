import { css } from "styled-system/css";
import { getRecipes } from "@/lib/mealie";
import { RecipeCard } from "@/components/recipe-card";
import { CreateRecipeButton } from "@/components/create-recipe-modal";

export default async function RecipesPage() {
  const { items: recipes, total } = await getRecipes(1, 50);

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
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
          mb: "28px",
        })}
      >
        <div>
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
            Recipes
          </h1>
          <p
            className={css({
              fontSize: "15px",
              color: "neutral.500",
            })}
          >
            {total} recipes in your collection
          </p>
        </div>
        <CreateRecipeButton />
      </div>
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "24px",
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
