import {
  pgTable,
  text,
  real,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

/**
 * Cleaver-side metadata for a Mealie meal plan entry.
 *
 * Mealie owns the meal plan entry itself (recipe, date, entryType, title).
 * This table extends each entry with:
 *  - servings: number of portions being cooked for this slot
 *  - parentEntryId: for sides — points at the sibling "main" entry they belong to
 */
export const mealPlanEntryMeta = pgTable(
  "meal_plan_entry_meta",
  {
    /** The Mealie meal plan entry id (UUID from Mealie). One-to-one. */
    mealieEntryId: text("mealie_entry_id").primaryKey(),
    /** Absolute servings count (e.g. 4 means cook for 4 people). */
    servings: real("servings").notNull(),
    /** For sides: the Mealie entry id of the parent meal this accompanies. */
    parentEntryId: text("parent_entry_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    parentIdx: index("meal_plan_entry_meta_parent_idx").on(t.parentEntryId),
  })
);

export type MealPlanEntryMeta = typeof mealPlanEntryMeta.$inferSelect;
export type NewMealPlanEntryMeta = typeof mealPlanEntryMeta.$inferInsert;
