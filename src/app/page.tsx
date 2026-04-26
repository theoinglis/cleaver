import Link from "next/link";
import { css } from "styled-system/css";
import {
  getMealPlans,
  getRecipes,
  getRecipeImageUrl,
  getShoppingLists,
  getShoppingList,
} from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { MealPlanEntry, ShoppingListItem } from "@/lib/types";
import { RecipePlaceholder } from "@/components/recipe-placeholder";
import { MealSection } from "@/components/meal-day";
import { groupDayEntries } from "@/lib/meal-day";
import {
  PlannerEditingProvider,
  PlannerEditToggle,
} from "@/components/planner-editing";
import { PlannerDayAddButton } from "@/components/planner-day-add-button";
import { HomeShoppingSummary } from "@/components/home-shopping-summary";
import { getMetaForEntries } from "@/lib/meal-plan-meta";
import {
  enrichItems,
  mergeItems,
  groupByCategory,
  CATEGORY_COLORS,
} from "@/lib/shopping-list";

function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function getDateStrings(): { yesterday: string; today: string; tomorrow: string } {
  const now = new Date();
  const fmt = (d: Date) => d.toISOString().split("T")[0];

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);

  return {
    yesterday: fmt(yesterday),
    today: fmt(now),
    tomorrow: fmt(tomorrow),
  };
}

export default async function HomePage() {
  await initMealieAuth();
  const dates = getDateStrings();

  const [mealPlansRes, recipesRes, shoppingListsRes] = await Promise.all([
    getMealPlans(dates.yesterday, dates.tomorrow),
    getRecipes(1, 6),
    getShoppingLists(),
  ]);

  const entries = mealPlansRes.items;
  const recentRecipes = recipesRes.items;
  const shoppingLists = shoppingListsRes.items;

  const metaMap = await getMetaForEntries(entries.map((e) => String(e.id)));

  // Group meals by date
  const mealsByDate: Record<string, MealPlanEntry[]> = {
    [dates.yesterday]: [],
    [dates.today]: [],
    [dates.tomorrow]: [],
  };
  for (const entry of entries) {
    if (mealsByDate[entry.date]) {
      mealsByDate[entry.date].push(entry);
    }
  }

  // Fetch first shopping list details if available for a quick summary.
  // We run the same enrich + merge pipeline as the shopping detail page so
  // both surfaces show consistent "tomato — 3" structured rows rather than
  // the raw "3 tomatoes from Pasta Sauce" text.
  let activeListItems: ShoppingListItem[] = [];
  let activeListName = "";
  let activeListId = "";
  let summaryItems: { id: string; display: string; color: string }[] = [];
  if (shoppingLists.length > 0) {
    try {
      const list = await getShoppingList(shoppingLists[0].id);
      activeListItems = list.listItems || [];
      activeListName = list.name;
      activeListId = list.id;

      const recipeLookup = new Map<string, { name: string; slug: string }>();
      for (const ref of list.recipeReferences) {
        if (ref.recipe) {
          recipeLookup.set(ref.recipeId, {
            name: ref.recipe.name,
            slug: ref.recipe.slug,
          });
        }
      }

      const unchecked = activeListItems.filter((i) => !i.checked);
      const enriched = await enrichItems(unchecked);
      const merged = mergeItems(enriched, recipeLookup);
      const grouped = groupByCategory(merged);

      // Flatten in category order so the summary list groups foods of the
      // same kind together, mirroring the detail page's visual rhythm.
      const categoryColorById = new Map<string, string>();
      const flat: typeof merged = [];
      for (const g of grouped) {
        for (const item of g.items) {
          categoryColorById.set(item.id, g.color);
          flat.push(item);
        }
      }

      summaryItems = flat.map((item) => ({
        id: item.id,
        display: item.mergedDisplay,
        color: categoryColorById.get(item.id) || CATEGORY_COLORS.Other,
      }));
    } catch {
      // ignore
    }
  }
  const uncheckedItems = activeListItems.filter((i) => !i.checked);
  const checkedCount = activeListItems.filter((i) => i.checked).length;

  const dayConfigs = [
    { date: dates.today, label: "Today", sublabel: formatDateLabel(dates.today), highlight: true },
    { date: dates.tomorrow, label: "Tomorrow", sublabel: formatDateLabel(dates.tomorrow), highlight: false },
    { date: dates.yesterday, label: "Yesterday", sublabel: formatDateLabel(dates.yesterday), highlight: false },
  ];

  const greeting = getGreeting();

  return (
    <PlannerEditingProvider>
    <main
      className={css({
        maxW: "900px",
        mx: "auto",
        px: "20px",
        py: "32px",
        sm: { px: "40px", py: "48px" },
      })}
    >
      {/* Greeting */}
      <h1
        className={css({
          fontSize: "26px",
          sm: { fontSize: "32px" },
          fontWeight: "700",
          letterSpacing: "-0.02em",
          color: "neutral.900",
          mb: "4px",
        })}
      >
        {greeting}
      </h1>
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: "32px",
          gap: "12px",
          flexWrap: "wrap",
        })}
      >
        <p
          className={css({
            fontSize: "15px",
            color: "neutral.500",
          })}
        >
          {formatDateLabel(dates.today)}
        </p>
        <PlannerEditToggle />
      </div>

      {/* Meal plan section */}
      <div
        className={css({
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          mb: "40px",
        })}
      >
        {dayConfigs.map(({ date, label, sublabel, highlight }) => {
          const dayMeals = mealsByDate[date] || [];
          return (
            <section
              key={date}
              className={css({
                bg: "white",
                borderRadius: "14px",
                border: "1px solid",
                borderColor: highlight ? "brand.300" : "neutral.200",
                overflow: "hidden",
                shadow: highlight
                  ? "0 2px 12px rgba(196,160,138,0.15)"
                  : "0 1px 3px rgba(0,0,0,0.04)",
              })}
            >
              <div
                className={css({
                  px: "20px",
                  py: "14px",
                  borderBottom: "1px solid",
                  borderColor: highlight ? "brand.100" : "neutral.100",
                  bg: highlight ? "brand.50" : "neutral.50",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                })}
              >
                <div>
                  <h2
                    className={css({
                      fontSize: "16px",
                      fontWeight: "700",
                      color: highlight ? "brand.700" : "neutral.700",
                    })}
                  >
                    {label}
                  </h2>
                  <p
                    className={css({
                      fontSize: "12px",
                      color: highlight ? "brand.500" : "neutral.400",
                      mt: "1px",
                    })}
                  >
                    {sublabel}
                  </p>
                </div>
                <Link
                  href="/planner"
                  className={css({
                    fontSize: "12px",
                    fontWeight: "500",
                    color: "brand.500",
                    _hover: { color: "brand.700" },
                  })}
                >
                  View planner
                </Link>
              </div>

              <div
                className={css({
                  p: "12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                })}
              >
                {dayMeals.length === 0 ? (
                  <p
                    className={css({
                      fontSize: "14px",
                      color: "neutral.400",
                      fontStyle: "italic",
                      py: "8px",
                      textAlign: "center",
                    })}
                  >
                    No meals planned
                  </p>
                ) : (
                  (() => {
                    const { sections, orphanSides } = groupDayEntries(
                      dayMeals,
                      metaMap
                    );
                    return (
                      <>
                        {sections.map((section) => (
                          <MealSection
                            key={section.type}
                            section={section}
                            metaMap={metaMap}
                            date={date}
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
                            date={date}
                          />
                        )}
                      </>
                    );
                  })()
                )}
                <PlannerDayAddButton
                  date={date}
                  parentOptions={dayMeals
                    .filter((e) => e.entryType !== "side")
                    .map((e) => ({
                      id: e.id,
                      entryType: e.entryType,
                      label: e.recipe?.name || e.title || "Untitled",
                    }))}
                />
              </div>
            </section>
          );
        })}
      </div>

      {/* Shopping list summary */}
      {activeListItems.length > 0 && (
        <section className={css({ mb: "40px" })}>
          <h2
            className={css({
              fontSize: "20px",
              fontWeight: "700",
              letterSpacing: "-0.01em",
              color: "neutral.900",
              mb: "12px",
            })}
          >
            Shopping List
          </h2>
          <div
            className={css({
              bg: "white",
              borderRadius: "14px",
              border: "1px solid",
              borderColor: "neutral.200",
              p: "16px",
              shadow: "0 1px 3px rgba(0,0,0,0.04)",
            })}
          >
            {/* Clickable header that takes you straight to the list */}
            <Link
              href={`/shopping/${activeListId}`}
              className={css({
                display: "flex",
                alignItems: "center",
                gap: "12px",
                mb: "12px",
                textDecoration: "none",
                _hover: { "& .list-name": { color: "brand.600" } },
              })}
            >
              <span
                className={"list-name " + css({
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "neutral.900",
                  transition: "color 0.15s",
                })}
              >
                {activeListName}
              </span>
              <span
                className={css({
                  fontSize: "12px",
                  color: "neutral.400",
                  fontWeight: "500",
                })}
              >
                {uncheckedItems.length} remaining &middot; {checkedCount} done
              </span>
              <span
                aria-hidden
                className={css({
                  ml: "auto",
                  color: "neutral.400",
                  fontSize: "16px",
                  lineHeight: 1,
                })}
              >
                &rsaquo;
              </span>
            </Link>
            {/* Progress bar */}
            <div
              className={css({
                h: "6px",
                borderRadius: "3px",
                bg: "neutral.100",
                overflow: "hidden",
                mb: "12px",
              })}
            >
              <div
                style={{
                  width: `${activeListItems.length > 0 ? (checkedCount / activeListItems.length) * 100 : 0}%`,
                }}
                className={css({
                  h: "100%",
                  borderRadius: "3px",
                  bg:
                    checkedCount === activeListItems.length
                      ? "green.500"
                      : "brand.500",
                  transition: "width 0.3s ease",
                })}
              />
            </div>
            <HomeShoppingSummary items={summaryItems} />
          </div>
        </section>
      )}

      {/* Recently updated recipes */}
      <section>
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: "12px",
          })}
        >
          <h2
            className={css({
              fontSize: "20px",
              fontWeight: "700",
              letterSpacing: "-0.01em",
              color: "neutral.900",
            })}
          >
            Recent Recipes
          </h2>
          <Link
            href="/recipes"
            className={css({
              fontSize: "13px",
              fontWeight: "500",
              color: "brand.500",
              _hover: { color: "brand.700" },
            })}
          >
            View all &rarr;
          </Link>
        </div>
        <div
          className={css({
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            sm: { gridTemplateColumns: "repeat(3, 1fr)" },
            gap: "12px",
          })}
        >
          {recentRecipes.map((recipe) => (
            <Link
              key={recipe.id}
              href={`/recipes/${recipe.slug}`}
              className={css({
                bg: "white",
                borderRadius: "12px",
                border: "1px solid",
                borderColor: "neutral.200",
                overflow: "hidden",
                _hover: { shadow: "0 4px 12px rgba(0,0,0,0.08)" },
                transition: "box-shadow 0.2s ease",
              })}
            >
              <div
                className={css({
                  position: "relative",
                  w: "100%",
                  h: "100px",
                  sm: { h: "120px" },
                  overflow: "hidden",
                  bg: "neutral.100",
                })}
              >
                {recipe.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={getRecipeImageUrl(recipe.id)}
                    alt={recipe.name}
                    className={css({
                      w: "100%",
                      h: "100%",
                      objectFit: "cover",
                    })}
                  />
                ) : (
                  <RecipePlaceholder name={recipe.name} />
                )}
              </div>
              <div className={css({ p: "10px" })}>
                <h3
                  className={css({
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "neutral.700",
                    lineClamp: 2,
                    lineHeight: "1.3",
                  })}
                >
                  {recipe.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
    </PlannerEditingProvider>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
