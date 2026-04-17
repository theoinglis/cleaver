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
import { RecipePlaceholder } from "@/components/recipe-placeholder";
import { SunGauge } from "@/components/sun-gauge";
import { ServingsEditor } from "@/components/servings-editor";
import { getMetaForEntries } from "@/lib/meal-plan-meta";
import type { MealPlanEntryMeta } from "@/lib/db/schema";

// Meal types that get their own section header. "side" is intentionally omitted
// — sides render nested under their parent main meal, unless orphaned.
const MAIN_SECTION_ORDER = [
  "breakfast",
  "lunch",
  "dinner",
  "dessert",
  "snack",
  "drink",
];

const SECTION_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  dessert: "Dessert",
  snack: "Snack",
  drink: "Drink",
  side: "Side",
};

// Day-remaining gauge fraction for each meal section. null = no gauge.
const SECTION_GAUGE: Record<string, number | null> = {
  breakfast: 0.75,
  lunch: 0.5,
  dinner: 0.25,
  dessert: null,
  snack: null,
  drink: null,
  side: null,
};

type MealWithSides = {
  main: MealPlanEntry;
  sides: MealPlanEntry[];
};

type DaySection = {
  type: string;
  entries: MealWithSides[];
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
                  />
                )}
                <AddMealButton date={day.date} parentOptions={parentOptions} />
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}

// ---------- grouping ----------

function groupDayEntries(
  dayEntries: MealPlanEntry[],
  metaMap: Map<string, MealPlanEntryMeta>
): { sections: DaySection[]; orphanSides: MealPlanEntry[] } {
  const mains = dayEntries.filter((e) => e.entryType !== "side");
  const sides = dayEntries.filter((e) => e.entryType === "side");

  const mainIdSet = new Set(mains.map((m) => String(m.id)));
  const sidesByParent = new Map<string, MealPlanEntry[]>();
  const orphanSides: MealPlanEntry[] = [];

  for (const side of sides) {
    const meta = metaMap.get(String(side.id));
    const parentId = meta?.parentEntryId;
    if (parentId && mainIdSet.has(parentId)) {
      const list = sidesByParent.get(parentId) || [];
      list.push(side);
      sidesByParent.set(parentId, list);
    } else {
      orphanSides.push(side);
    }
  }

  const sections: DaySection[] = MAIN_SECTION_ORDER
    .map<DaySection>((type) => ({
      type,
      entries: mains
        .filter((m) => m.entryType === type)
        .map<MealWithSides>((main) => ({
          main,
          sides: sidesByParent.get(String(main.id)) || [],
        })),
    }))
    .filter((s) => s.entries.length > 0);

  return { sections, orphanSides };
}

// ---------- components ----------

function MealSection({
  section,
  metaMap,
}: {
  section: DaySection;
  metaMap: Map<string, MealPlanEntryMeta>;
}) {
  const label = SECTION_LABELS[section.type] || section.type;
  const gauge = SECTION_GAUGE[section.type];

  return (
    <div className={css({ display: "flex", flexDirection: "column", gap: "6px" })}>
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "6px",
          px: "4px",
          fontSize: "11px",
          fontWeight: "600",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "neutral.400",
        })}
      >
        {gauge !== null && gauge !== undefined && (
          <SunGauge fraction={gauge} size={14} />
        )}
        <span>{label}</span>
      </div>

      <div className={css({ display: "flex", flexDirection: "column", gap: "4px" })}>
        {section.entries.map(({ main, sides }) => (
          <div
            key={main.id}
            className={css({ display: "flex", flexDirection: "column", gap: "4px" })}
          >
            <MealEntry entry={main} metaMap={metaMap} />
            {sides.map((side) => (
              <MealEntry
                key={side.id}
                entry={side}
                metaMap={metaMap}
                isNestedSide
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function MealEntry({
  entry,
  metaMap,
  isNestedSide = false,
}: {
  entry: MealPlanEntry;
  metaMap: Map<string, MealPlanEntryMeta>;
  isNestedSide?: boolean;
}) {
  const hasRecipe = entry.recipe && entry.recipeId;
  const name = entry.recipe?.name || entry.title || "Untitled";
  const meta = metaMap.get(String(entry.id));
  const servings = meta?.servings ?? null;

  const href = hasRecipe
    ? `/recipes/${entry.recipe!.slug}${servings ? `?servings=${servings}` : ""}`
    : null;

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
      <div
        className={css({
          w: "36px",
          h: "36px",
          borderRadius: "6px",
          overflow: "hidden",
          flexShrink: 0,
          position: "relative",
          bg: "neutral.100",
        })}
      >
        {hasRecipe && entry.recipe?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={getRecipeImageUrl(entry.recipeId!)}
            alt=""
            className={css({
              w: "100%",
              h: "100%",
              objectFit: "cover",
            })}
          />
        ) : (
          <RecipePlaceholder name={name} />
        )}
      </div>
      <div className={css({ minW: 0, flex: 1 })}>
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
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            gap: "4px",
            mt: "2px",
            fontSize: "10px",
            color: "neutral.400",
          })}
        >
          <ServingsEditor
            entryId={entry.id}
            initial={servings}
            parentEntryId={meta?.parentEntryId ?? null}
          />
          {entry.entryType === "side" && (
            <span
              className={css({
                display: "inline-flex",
                alignItems: "center",
                px: "4px",
                py: "0",
                fontSize: "9px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                color: "brand.600",
                bg: "brand.50",
                borderRadius: "3px",
              })}
            >
              Side
            </span>
          )}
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
        pl: isNestedSide ? "16px" : "6px",
        borderRadius: "8px",
        bg: "neutral.50",
        _hover: { bg: "neutral.100" },
        transition: "background 0.15s ease",
      })}
    >
      {href ? (
        <Link href={href} className={css({ flex: 1, minW: 0 })}>
          {inner}
        </Link>
      ) : (
        inner
      )}
      <DeleteMealButton entryId={entry.id} />
    </div>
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
