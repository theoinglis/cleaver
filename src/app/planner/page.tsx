import Link from "next/link";
import { css } from "styled-system/css";
import { getMealPlans, getShoppingLists } from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { getWeekRange } from "@/lib/dates";
import { AddMealsToListButton } from "@/components/add-meals-to-list";
import { MealSection } from "@/components/meal-day";
import { groupDayEntries } from "@/lib/meal-day";
import {
  PlannerEditingProvider,
  PlannerEditToggle,
} from "@/components/planner-editing";
import { PlannerDayAddButton } from "@/components/planner-day-add-button";
import { getMetaForEntries } from "@/lib/meal-plan-meta";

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

  const metaMap = await getMetaForEntries(entries.map((e) => String(e.id)));

  // Unique recipes for the "add to shopping list" bulk action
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

  const entriesByDate = new Map<string, typeof entries>();
  for (const entry of entries) {
    const existing = entriesByDate.get(entry.date) || [];
    existing.push(entry);
    entriesByDate.set(entry.date, existing);
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <PlannerEditingProvider>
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
          <PlannerEditToggle />
          <AddMealsToListButton
            recipes={weekRecipes}
            shoppingLists={shoppingLists.map((l) => ({ id: l.id, name: l.name }))}
          />
          <Link href={`/planner?week=${offset - 1}`} className={navButtonClass}>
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
          <Link href={`/planner?week=${offset + 1}`} className={navButtonClass}>
            Next &rarr;
          </Link>
        </div>
      </div>

      <p
        className={css({
          fontSize: "15px",
          color: "neutral.500",
          mb: "24px",
        })}
      >
        {days[0].label} — {days[6].label}
      </p>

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
          const { sections, orphanSides } = groupDayEntries(
            dayEntries,
            metaMap
          );

          const parentOptions = dayEntries
            .filter((e) => e.entryType !== "side")
            .map((e) => ({
              id: e.id,
              entryType: e.entryType,
              label: e.recipe?.name || e.title || "Untitled",
            }));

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

              <div
                className={css({
                  p: "8px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                })}
              >
                {sections.map((section) => (
                  <MealSection
                    key={section.type}
                    section={section}
                    metaMap={metaMap}
                    date={day.date}
                  />
                ))}
                {orphanSides.length > 0 && (
                  <MealSection
                    section={{
                      type: "side",
                      entries: orphanSides.map((s) => ({
                        main: s,
                        sides: [],
                      })),
                    }}
                    metaMap={metaMap}
                    date={day.date}
                  />
                )}
                <PlannerDayAddButton
                  date={day.date}
                  parentOptions={parentOptions}
                />
              </div>
            </div>
          );
        })}
      </div>
    </main>
    </PlannerEditingProvider>
  );
}

const navButtonClass = css({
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
});
