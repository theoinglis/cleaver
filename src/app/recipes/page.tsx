import { css } from "styled-system/css";
import { getRecipes, getUserFavourites } from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { getCurrentUser } from "@/lib/auth";
import { CreateRecipeButton } from "@/components/create-recipe-modal";
import { RecipeSearch } from "@/components/recipe-search";

export default async function RecipesPage() {
  await initMealieAuth();
  const user = await getCurrentUser();
  const [{ items: recipes, total }, favouriteIds] = await Promise.all([
    getRecipes(1, -1),
    user ? getUserFavourites(user.id) : Promise.resolve([]),
  ]);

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
      <RecipeSearch recipes={recipes} favouriteIds={favouriteIds} />
    </main>
  );
}
