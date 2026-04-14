import { ViewTransition } from "react";
import Link from "next/link";
import { css } from "styled-system/css";
import { RecipeSummary } from "@/lib/types";
import { getRecipeImageUrl } from "@/lib/mealie";
import { formatDuration } from "@/lib/format";
import { StarRating } from "@/components/star-rating";
import { FavouriteButton } from "@/components/favourite-button";
import { RecipePlaceholder } from "@/components/recipe-placeholder";
import { ImageSearchButton } from "@/components/image-search-button";

export function RecipeCard({
  recipe,
  isFavourite = false,
}: {
  recipe: RecipeSummary;
  isFavourite?: boolean;
}) {
  const hasImage = !!recipe.image;
  const imageUrl = hasImage ? getRecipeImageUrl(recipe.id) : null;
  const time = formatDuration(recipe.totalTime || recipe.cookTime);

  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className={css({
        display: "flex",
        flexDirection: "column",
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
      {/* Image with title overlay */}
      <div
        className={css({
          position: "relative",
          aspectRatio: "4/3",
          overflow: "hidden",
          bg: "neutral.200",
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
                <div
                  className={css({
                    position: "absolute",
                    inset: 0,
                    bg: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.15) 40%, transparent 100%)",
                  })}
                />
              </>
            ) : (
              <RecipePlaceholder name={recipe.name} />
            )}
          </div>
        </ViewTransition>
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        {!hasImage && (
          <div onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
            <ImageSearchButton slug={recipe.slug} recipeName={recipe.name} />
          </div>
        )}
        <div
          className={css({
            position: "absolute",
            top: "10px",
            right: "10px",
            zIndex: 2,
          })}
        >
          <FavouriteButton
            slug={recipe.slug}
            isFavourite={isFavourite}
            size={20}
            className={css({
              color: "rgba(255,255,255,0.7)",
              _hover: { color: "white" },
              filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.3))",
            })}
          />
        </div>
        <ViewTransition name={`recipe-title-${recipe.id}`}>
          <h3
            className={css({
              position: "absolute",
              bottom: "14px",
              left: "16px",
              right: "16px",
              fontSize: "16px",
              fontWeight: "600",
              lineHeight: "1.3",
              color: "white",
              lineClamp: 2,
              textShadow: "0 1px 4px rgba(0,0,0,0.3)",
            })}
          >
            {recipe.name}
          </h3>
        </ViewTransition>
      </div>

      {/* Footer: stars, time, categories */}
      <div
        className={css({
          px: "16px",
          py: "10px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        })}
      >
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            gap: "8px",
          })}
        >
          <StarRating rating={recipe.rating} size={14} />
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
        </div>
        {recipe.recipeCategory?.length > 0 && (
          <div
            className={css({
              display: "flex",
              gap: "6px",
              overflow: "hidden",
            })}
          >
            {recipe.recipeCategory.map((cat) => (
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
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                })}
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}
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
