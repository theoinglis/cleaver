import Link from "next/link";
import { css } from "styled-system/css";
import { RecipeSummary } from "@/lib/types";
import { getRecipeImageUrl } from "@/lib/mealie";
import { formatDuration } from "@/lib/format";

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const imageUrl = getRecipeImageUrl(recipe.id);
  const time = formatDuration(recipe.totalTime || recipe.cookTime);

  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className={css({
        display: "block",
        borderRadius: "16px",
        overflow: "hidden",
        bg: "white",
        shadow: "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)",
        transition: "all 0.25s ease",
        _hover: {
          shadow: "0 10px 25px rgba(0,0,0,0.1), 0 4px 10px rgba(0,0,0,0.06)",
          transform: "translateY(-2px)",
        },
      })}
    >
      <div
        className={css({
          position: "relative",
          aspectRatio: "4/3",
          overflow: "hidden",
          bg: "neutral.200",
        })}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={recipe.name}
          loading="lazy"
          className={css({
            position: "absolute",
            inset: 0,
            w: "100%",
            h: "100%",
            objectFit: "cover",
            transition: "transform 0.3s ease",
          })}
        />
      </div>
      <div
        className={css({
          p: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        })}
      >
        <h3
          className={css({
            fontSize: "16px",
            fontWeight: "600",
            lineHeight: "1.3",
            color: "neutral.900",
            lineClamp: 2,
          })}
        >
          {recipe.name}
        </h3>
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flexWrap: "wrap",
          })}
        >
          {time && (
            <span
              className={css({
                fontSize: "13px",
                color: "neutral.500",
                display: "flex",
                alignItems: "center",
                gap: "4px",
              })}
            >
              <ClockIcon />
              {time}
            </span>
          )}
          {recipe.recipeCategory?.slice(0, 2).map((cat) => (
            <span
              key={cat.id}
              className={css({
                fontSize: "12px",
                color: "brand.700",
                bg: "brand.50",
                px: "8px",
                py: "2px",
                borderRadius: "999px",
                fontWeight: "500",
              })}
            >
              {cat.name}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

function ClockIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
