import {
  pgTable,
  primaryKey,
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

/**
 * Cleaver-side fallback link from a shopping list food → the recipe it was
 * added from. Mealie tracks this in `recipeReferences` on each shopping
 * item, but it loses that link when the user manually edits an item or
 * Mealie's "consolidate" function merges duplicates. We snapshot the link
 * at add-time so the shopping list can keep showing recipe origin even
 * after Mealie forgets it.
 *
 * Keyed by (listId, foodNameLower) — not by item id — so the link survives
 * Mealie merging items together.
 */
export const shoppingItemRecipeLink = pgTable(
  "shopping_item_recipe_link",
  {
    /** Mealie shopping list id this link belongs to. */
    mealieListId: text("mealie_list_id").notNull(),
    /** Lowercased food name (so lookups are case-insensitive). */
    foodNameLower: text("food_name_lower").notNull(),
    /** Mealie recipe id we're linking back to. */
    mealieRecipeId: text("mealie_recipe_id").notNull(),
    /** Optional scale factor at the time of add (recipe was added Nx). */
    recipeScale: real("recipe_scale"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.mealieListId, t.foodNameLower] }),
    listIdx: index("shopping_item_recipe_link_list_idx").on(t.mealieListId),
  })
);

export type ShoppingItemRecipeLink =
  typeof shoppingItemRecipeLink.$inferSelect;
export type NewShoppingItemRecipeLink =
  typeof shoppingItemRecipeLink.$inferInsert;
