import Link from "next/link";
import { css } from "styled-system/css";
import {
  getMealPlans,
  getRecipeImageUrl,
  getShoppingLists,
} from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { getWeekRange } from "@/lib/dates";
import { MealPlanEntry } from "@/lib/types";
import { AddMealButton } from "@/components/add-meal-form";
import { DeleteMealButton } from "@/components/delete-meal-button";
import { AddMealsToListButton } from "@/components/add-meals-to-list";

const MEAL_TYPE_ORDER = [
  "breakfast",
  "lunch",
  "dinner",
  "side",
  "dessert",
  "snack",
  "drink",
];

const MEAL_TYPE_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  side: "Side",
  dessert: "Dessert",
  snack: "Snack",
  drink: "Drink",
};

export default async function PlannerPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week } = await searchParams;
  await initMealieAuth();
  const offset = week ? parseInt(week, 10) : 0;
  const { startDate, endDate, days } = getWeekRange(offset);
  const [{ items: entries }, { items: shoppingLists }] = await Promise.all([
    getMealPlans(startDate, endDate),
    getShoppingLists(),
  ]);

  // Collect unique recipes for the "add to shopping list" bulk action
  const seenIds = new Set<string>();
  const weekRecipes: { id: string; name: string }[] = [];
  for (const e of entries) {
    if (e.recipeId && !seenIds.has(e.recipeId)) {
      seenIds.add(e.recipeId);
      weekRecipes.push({
        id: e.recipeId,
        name: e.recipe?.name || e.title || "Untitled",
      });
    }
  }

  const entriesByDate = new Map<string, MealPlanEntry[]>();
  for (const entry of entries) {
    const existing = entriesByDate.get(entry.date) || [];
    existing.push(entry);
    entriesByDate.set(entry.date, existing);
  }

  const today = new Date().toISOString().split("T")[0];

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
      {/* Header */}
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: "16px",
          flexWrap: "wrap",
          gap: "12px",
        })}
      >
        <h1
          className={css({
            fontSize: "28px",
            sm: { fontSize: "32px" },
            fontWeight: "700",
            letterSpacing: "-0.02em",
            color: "neutral.900",
          })}
        >
          Meal Planner
        </h1>
        <div className={css({ display: "flex", gap: "8px", flexWrap: "wrap" })}>
          <AddMealsToListButton
            recipes={weekRecipes}
            shoppingLists={shoppingLists.map((l) => ({ id: l.id, name: l.name }))}
          />
          <Link
            href={`/planner?week=${offset - 1}`}
            className={css({
              px: "14px",
              py: "8px",
              borderRadius: "8px",
              bg: "white",
              border: "1px solid",
              borderColor: "neutral.200",
              fontSize: "14px",
              fontWeight: "500",
              color: "neutral.600",
              _hover: { bg: "neutral.50" },
            })}
          >
            &larr; Prev
          </Link>
          {offset !== 0 && (
            <Link
              href="/planner"
              className={css({
                px: "14px",
                py: "8px",
                borderRadius: "8px",
                bg: "brand.500",
                fontSize: "14px",
                fontWeight: "500",
                color: "white",
                _hover: { bg: "brand.600" },
              })}
            >
              Today
            </Link>
          )}
          <Link
            href={`/planner?week=${offset + 1}`}
            className={css({
              px: "14px",
              py: "8px",
              borderRadius: "8px",
              bg: "white",
              border: "1px solid",
              borderColor: "neutral.200",
              fontSize: "14px",
              fontWeight: "500",
              color: "neutral.600",
              _hover: { bg: "neutral.50" },
            })}
          >
            Next &rarr;
          </Link>
        </div>
      </div>

      {/* Week subtitle */}
      <p
        className={css({
          fontSize: "15px",
          color: "neutral.500",
          mb: "24px",
        })}
      >
        {days[0].label} — {days[6].label}
      </p>

      {/* Week grid */}
      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "12px",
          md: { gridTemplateColumns: "repeat(7, 1fr)", gap: "8px" },
        })}
      >
        {days.map((day) => {
          const dayEntries = entriesByDate.get(day.date) || [];
          const isToday = day.date === today;

          // Sort by meal type order
          dayEntries.sort(
            (a, b) =>
              MEAL_TYPE_ORDER.indexOf(a.entryType) -
              MEAL_TYPE_ORDER.indexOf(b.entryType)
          );

          return (
            <div
              key={day.date}
              className={css({
                bg: "white",
                borderRadius: "12px",
                border: "1px solid",
                borderColor: isToday ? "brand.400" : "neutral.200",
                overflow: "hidden",
                minH: "160px",
              })}
            >
              {/* Day header */}
              <div
                className={css({
                  px: "12px",
                  py: "10px",
                  borderBottom: "1px solid",
                  borderColor: isToday ? "brand.100" : "neutral.100",
                  bg: isToday ? "brand.50" : "neutral.50",
                })}
              >
                <div
                  className={css({
                    fontSize: "11px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: isToday ? "brand.600" : "neutral.400",
                  })}
                >
                  {day.dayName}
                </div>
                <div
                  className={css({
                    fontSize: "15px",
                    fontWeight: "600",
                    color: isToday ? "brand.700" : "neutral.700",
                  })}
                >
                  {day.label}
                </div>
              </div>

              {/* Entries */}
              <div
                className={css({
                  p: "8px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                })}
              >
                {dayEntries.map((entry) => (
                  <MealEntry key={entry.id} entry={entry} />
                ))}
                <AddMealButton date={day.date} />
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}

function MealEntry({ entry }: { entry: MealPlanEntry }) {
  const hasRecipe = entry.recipe && entry.recipeId;
  const name = entry.recipe?.name || entry.title || "Untitled";
  const typeLabel = MEAL_TYPE_LABELS[entry.entryType] || entry.entryType;

  const inner = (
    <div
      className={css({
        display: "flex",
        gap: "8px",
        alignItems: "center",
        flex: 1,
        minW: 0,
      })}
    >
      {hasRecipe && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getRecipeImageUrl(entry.recipeId!)}
          alt=""
          className={css({
            w: "36px",
            h: "36px",
            borderRadius: "6px",
            objectFit: "cover",
            flexShrink: 0,
          })}
        />
      )}
      <div className={css({ minW: 0, flex: 1 })}>
        <div
          className={css({
            fontSize: "10px",
            fontWeight: "600",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            color: "brand.500",
            mb: "1px",
          })}
        >
          {typeLabel}
        </div>
        <div
          className={css({
            fontSize: "12px",
            fontWeight: "500",
            color: "neutral.700",
            lineClamp: 2,
          })}
        >
          {name}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={css({
        display: "flex",
        alignItems: "center",
        gap: "4px",
        p: "6px",
        borderRadius: "8px",
        bg: "neutral.50",
        _hover: { bg: "neutral.100" },
        transition: "background 0.15s ease",
      })}
    >
      {hasRecipe ? (
        <Link
          href={`/recipes/${entry.recipe!.slug}`}
          className={css({ flex: 1, minW: 0 })}
        >
          {inner}
        </Link>
      ) : (
        inner
      )}
      <DeleteMealButton entryId={entry.id} />
    </div>
  );
}
