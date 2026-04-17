import Link from "next/link";
import { notFound } from "next/navigation";
import { css } from "styled-system/css";
import { getShoppingList, parseIngredients } from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { ShoppingItem } from "@/components/shopping-item";
import { AddShoppingItem } from "@/components/add-shopping-item";
import { ClearCheckedButton } from "@/components/clear-checked-button";
import {
  ShoppingListItem,
  MergedShoppingListItem,
  ShoppingListRecipeRef,
  ParsedIngredient,
} from "@/lib/types";

// Keyword-based category fallback when parser doesn't return a label
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Spices: [
    "kashmiri chilli",
    "chilli powder",
    "chilli flake",
    "dried chilli",
    "cumin",
    "turmeric",
    "paprika",
    "cinnamon",
    "garam masala",
    "fenugreek",
    "cardamom",
    "clove",
    "nutmeg",
    "cayenne",
    "black pepper",
    "peppercorn",
    "saffron",
    "allspice",
    "curry powder",
    "five spice",
    "star anise",
    "ground coriander",
    "coriander seeds",
  ],
  Herbs: [
    "fresh coriander",
    "coriander leaves",
    "oregano",
    "basil",
    "thyme",
    "rosemary",
    "parsley",
    "mint",
    "dill",
    "bay leaf",
    "bay leaves",
    "mixed herbs",
    "chives",
    "tarragon",
    "sage",
    "coriander",
  ],
  "Vegetables & Greens": [
    "lime juice",
    "lemon juice",
    "juice of",
    "zest and juice",
    "vegetable or salad",
    "salad",
    "tofu",
    "butter beans",
    "kidney beans",
    "black beans",
    "cannellini beans",
    "borlotti beans",
    "broad beans",
    "green beans",
    "runner beans",
    "baked beans",
    "onion",
    "garlic",
    "ginger",
    "tomato",
    "potato",
    "carrot",
    "spinach",
    "lettuce",
    "cucumber",
    "pepper",
    "chilli",
    "lemon",
    "lime",
    "avocado",
    "mushroom",
    "courgette",
    "zucchini",
    "aubergine",
    "eggplant",
    "broccoli",
    "cauliflower",
    "cabbage",
    "celery",
    "leek",
    "spring onion",
    "shallot",
    "beetroot",
    "sweet potato",
    "squash",
    "pumpkin",
    "corn",
    "peas",
    "beans",
    "asparagus",
    "kale",
    "rocket",
    "watercress",
    "radish",
    "turnip",
    "parsnip",
    "apple",
    "banana",
    "orange",
    "mango",
    "pineapple",
    "berries",
    "strawberry",
    "blueberry",
    "raspberry",
    "grape",
    "melon",
    "pear",
    "peach",
    "plum",
    "cherry",
    "coconut",
  ],
  Meat: [
    "chicken",
    "beef",
    "pork",
    "lamb",
    "mince",
    "bacon",
    "sausage",
    "turkey",
    "duck",
    "ham",
    "steak",
    "chop",
    "fillet",
    "thigh",
    "breast",
    "drumstick",
    "wing",
    "rib",
    "brisket",
    "venison",
  ],
  Fish: [
    "salmon",
    "cod",
    "tuna",
    "prawn",
    "shrimp",
    "crab",
    "lobster",
    "mackerel",
    "sardine",
    "anchovy",
    "squid",
    "mussel",
    "clam",
    "haddock",
    "sea bass",
    "trout",
    "fish",
  ],
  Dairy: [
    "milk",
    "cheese",
    "butter",
    "cream",
    "yoghurt",
    "yogurt",
    "paneer",
    "creme fraiche",
    "sour cream",
    "mozzarella",
    "cheddar",
    "parmesan",
    "feta",
    "ricotta",
    "mascarpone",
    "ghee",
    "halloumi",
  ],
  Eggs: ["egg", "eggs"],
  Bakery: [
    "bread",
    "roll",
    "baguette",
    "naan",
    "pitta",
    "pita",
    "tortilla",
    "wrap",
    "crumpet",
    "muffin",
    "croissant",
    "brioche",
    "sourdough",
    "flatbread",
    "chapati",
    "roti",
  ],
  Pantry: [
    "chicken stock",
    "beef stock",
    "vegetable stock",
    "lamb stock",
    "fish stock",
    "stock cube",
    "stock pot",
    "oil",
    "vinegar",
    "salt",
    "sugar",
    "flour",
    "rice",
    "pasta",
    "noodle",
    "lentil",
    "chickpea",
    "stock",
    "bouillon",
    "soy sauce",
    "fish sauce",
    "tomato paste",
    "tomato puree",
    "coconut milk",
    "tin",
    "can",
    "semolina",
    "cornflour",
    "baking powder",
    "baking soda",
    "yeast",
    "honey",
    "maple syrup",
    "jam",
    "peanut butter",
    "mustard",
    "ketchup",
    "mayonnaise",
    "worcestershire",
    "hot sauce",
    "black bean sauce",
    "hoisin sauce",
    "oyster sauce",
    "teriyaki sauce",
    "sweet chilli sauce",
    "sriracha",
    "tahini",
    "miso",
    "sesame oil",
    "olive oil",
    "vegetable oil",
    "sunflower oil",
    "couscous",
    "quinoa",
    "oats",
    "cereal",
    "breadcrumb",
    "cashew",
    "almond",
    "walnut",
    "pecan",
    "pistachio",
    "pine nut",
    "peanut",
    "hazelnut",
    "nut",
    "seed",
    "pumpkin seed",
    "sesame seed",
    "sunflower seed",
    "flaxseed",
    "chia seed",
    "ready-made pie",
    "ready-made pies",
    "pie",
  ],
  Frozen: [
    "frozen",
    "ice cream",
    "ice lolly",
    "fish finger",
    "frozen pizza",
    "chips or potatoes",
    "oven chips",
    "chips",
  ],
  Drinks: [
    "juice",
    "water",
    "tea",
    "coffee",
    "beer",
    "wine",
    "cola",
    "lemonade",
    "squash",
    "cordial",
    "sparkling",
    "soda",
  ],
};

// Default colors per category — used when no Mealie label is available.
const CATEGORY_COLORS: Record<string, string> = {
  "Vegetables & Greens": "#4ade80",
  Fruit: "#fb923c",
  Herbs: "#16a34a",
  Spices: "#dc2626",
  Meat: "#ef4444",
  Fish: "#60a5fa",
  Dairy: "#fef3c7",
  Eggs: "#fde68a",
  Bakery: "#d97706",
  Pantry: "#a78bfa",
  Frozen: "#93c5fd",
  Drinks: "#38bdf8",
  Other: "#d4d4d4",
};

// Map keyword categories and Mealie labels to consistent display names.
// Mealie labels take priority, so we map our keyword categories to match them.
const LABEL_ALIASES: Record<string, string> = {
  "produce": "Vegetables & Greens",
  "fruits & vegetables": "Vegetables & Greens",
  "fruit": "Fruit",
  "fresh produce": "Vegetables & Greens",
  "herbs & spices": "Spices",
  "spices": "Spices",
  "seasonings": "Spices",
  "herbs": "Herbs",
  "cooking oils": "Pantry",
  "oils & vinegars": "Pantry",
  "condiments": "Pantry",
  "grains": "Pantry",
  "pasta & grains": "Pantry",
  "canned goods": "Pantry",
  "baking": "Pantry",
  "milk & cheese": "Dairy",
  "cheese": "Dairy",
  "butter": "Dairy",
  "cream": "Dairy",
  "yogurt": "Dairy",
  "eggs & dairy": "Eggs",
  "eggs": "Eggs",
  "poultry": "Meat",
  "red meat": "Meat",
  "seafood": "Fish",
  "bread": "Bakery",
  "beverages": "Drinks",
};

export default async function ShoppingListPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await initMealieAuth();

  let list;
  try {
    list = await getShoppingList(id);
  } catch {
    notFound();
  }

  // Build recipe lookup from list-level references
  const recipeLookup = new Map<string, { name: string; slug: string }>();
  for (const ref of list.recipeReferences) {
    if (ref.recipe) {
      recipeLookup.set(ref.recipeId, { name: ref.recipe.name, slug: ref.recipe.slug });
    }
  }

  const unchecked = list.listItems.filter((item) => !item.checked);
  const checked = list.listItems
    .filter((item) => item.checked)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  // Parse unlinked items via Mealie's NLP parser
  const enriched = await enrichItems(unchecked);

  // Merge duplicates, then group by category
  const merged = mergeItems(enriched, recipeLookup);
  const grouped = groupByCategory(merged);

  return (
    <main
      className={css({
        maxW: "700px",
        mx: "auto",
        px: "24px",
        py: "36px",
        sm: { px: "40px", py: "48px" },
      })}
    >
      <Link
        href="/shopping"
        className={css({
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "14px",
          fontWeight: "500",
          color: "neutral.500",
          mb: "20px",
          _hover: { color: "neutral.700" },
        })}
      >
        &larr; All lists
      </Link>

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
        {list.name}
      </h1>
      {/* Progress bar */}
      {(unchecked.length + checked.length) > 0 && (
        <div className={css({ mb: "24px" })}>
          <div
            className={css({
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: "8px",
            })}
          >
            <p className={css({ fontSize: "15px", color: "neutral.500" })}>
              {checked.length} of {unchecked.length + checked.length} done
            </p>
            <p
              className={css({
                fontSize: "14px",
                fontWeight: "600",
                color: unchecked.length === 0 ? "#16a34a" : "neutral.400",
              })}
            >
              {Math.round(
                (checked.length / (unchecked.length + checked.length)) * 100
              )}
              %
            </p>
          </div>
          <div
            className={css({
              h: "6px",
              bg: "neutral.100",
              borderRadius: "3px",
              overflow: "hidden",
            })}
          >
            <div
              style={{
                width: `${(checked.length / (unchecked.length + checked.length)) * 100}%`,
              }}
              className={css({
                h: "100%",
                bg: unchecked.length === 0 ? "#16a34a" : "#b8927c",
                borderRadius: "3px",
                transition: "width 0.3s ease",
              })}
            />
          </div>
        </div>
      )}

      <AddShoppingItem listId={id} />

      {/* Unchecked items grouped by category */}
      {grouped.map(({ label, color, items }) => (
        <div key={label} className={css({ mb: "24px" })}>
          <h2
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "neutral.400",
              mb: "8px",
              mt: "8px",
            })}
          >
            <span
              aria-hidden
              style={{ backgroundColor: color }}
              className={css({
                display: "inline-block",
                w: "8px",
                h: "8px",
                borderRadius: "50%",
                flexShrink: 0,
                boxShadow: "0 0 0 1px rgba(0,0,0,0.05)",
              })}
            />
            {label}
          </h2>
          <div
            className={css({
              bg: "white",
              borderRadius: "12px",
              px: "16px",
              shadow:
                "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
            })}
          >
            {items.map((item) => (
              <ShoppingItem
                key={item.id}
                listId={id}
                itemId={item.id}
                sourceIds={item.sourceIds}
                display={item.mergedDisplay}
                foodName={item.foodName}
                quantityDisplay={item.quantityDisplay}
                quantity={item.mergedQuantity}
                unitName={item.unitName}
                rawTexts={item.rawTexts}
                checked={item.checked}
                recipes={item.recipes}
              />
            ))}
          </div>
        </div>
      ))}

      {unchecked.length === 0 && (
        <p
          className={css({
            fontSize: "15px",
            color: "neutral.400",
            textAlign: "center",
            py: "32px",
          })}
        >
          All items checked off!
        </p>
      )}

      {/* Checked items */}
      {checked.length > 0 && (
        <div className={css({ mt: "16px" })}>
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: "8px",
            })}
          >
            <h2
              className={css({
                fontSize: "13px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "neutral.300",
              })}
            >
              Completed ({checked.length})
            </h2>
            <ClearCheckedButton
              listId={id}
              itemIds={checked.map((item) => item.id)}
            />
          </div>
          <div
            className={css({
              bg: "white",
              borderRadius: "12px",
              px: "16px",
              shadow: "0 1px 3px rgba(0,0,0,0.04)",
              opacity: 0.7,
            })}
          >
            {checked.map((item) => (
              <ShoppingItem
                key={item.id}
                listId={id}
                itemId={item.id}
                display={item.display || item.note}
                checked={item.checked}
              />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

/**
 * Enrich items that don't have a linked food by calling Mealie's NLP parser.
 * This gives us structured food names and potentially labels for categorization.
 */
async function enrichItems(
  items: ShoppingListItem[]
): Promise<ShoppingListItem[]> {
  const unlinked = items.filter((item) => !item.food);
  if (unlinked.length === 0) return items;

  let parsed: ParsedIngredient[] = [];
  try {
    const texts = unlinked.map((item) => item.display || item.note);
    parsed = await parseIngredients(texts);
  } catch {
    // Parser failed — return items as-is, keyword fallback will still work
    return items;
  }

  // Build a map of item id → parsed result
  const parsedMap = new Map<string, ParsedIngredient>();
  unlinked.forEach((item, i) => {
    if (parsed[i]) {
      parsedMap.set(item.id, parsed[i]);
    }
  });

  return items.map((item) => {
    if (item.food) return item; // Already linked

    const p = parsedMap.get(item.id);
    if (!p?.ingredient?.food) return item; // Parser didn't find a food

    return {
      ...item,
      food: {
        id: p.ingredient.food.id,
        name: p.ingredient.food.name,
      },
      unit: p.ingredient.unit
        ? {
            id: p.ingredient.unit.id,
            name: p.ingredient.unit.name,
            abbreviation: p.ingredient.unit.abbreviation,
          }
        : item.unit,
      quantity: p.ingredient.quantity ?? item.quantity,
      label: p.ingredient.food.label
        ? {
            id: p.ingredient.food.label.id,
            name: p.ingredient.food.label.name,
            color: p.ingredient.food.label.color,
          }
        : item.label,
    };
  });
}

/**
 * Match a food name against the keyword category map.
 * Returns the category name or null if no match.
 */
function matchCategory(foodName: string): string | null {
  const lower = foodName.toLowerCase();
  // Find all matches, prefer the longest keyword match
  let bestCategory: string | null = null;
  let bestLength = 0;
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword) && keyword.length > bestLength) {
        bestCategory = category;
        bestLength = keyword.length;
      }
    }
  }
  return bestCategory;
}

function collectRecipes(
  items: ShoppingListItem[],
  recipeLookup: Map<string, { name: string; slug: string }>
): { recipeId: string; name: string; slug: string }[] {
  const seen = new Set<string>();
  const recipes: { recipeId: string; name: string; slug: string }[] = [];
  for (const item of items) {
    for (const ref of item.recipeReferences || []) {
      if (!seen.has(ref.recipeId)) {
        seen.add(ref.recipeId);
        const info = recipeLookup.get(ref.recipeId);
        if (info) {
          recipes.push({ recipeId: ref.recipeId, name: info.name, slug: info.slug });
        }
      }
    }
  }
  return recipes;
}

function buildRawTexts(
  items: ShoppingListItem[],
  recipeLookup: Map<string, { name: string; slug: string }>
): { text: string; recipeName?: string }[] {
  return items.map((item) => {
    const text = item.display || item.note;
    const ref = item.recipeReferences?.[0];
    const recipeName = ref ? recipeLookup.get(ref.recipeId)?.name : undefined;
    return { text, recipeName };
  });
}

function mergeItems(
  items: ShoppingListItem[],
  recipeLookup: Map<string, { name: string; slug: string }>
): MergedShoppingListItem[] {
  const result: MergedShoppingListItem[] = [];
  const foodGroups = new Map<string, ShoppingListItem[]>();

  for (const item of items) {
    // Group by food ID for merging (only when food is linked in Mealie DB)
    if (item.food?.id) {
      const unitKey = item.unit?.id || "_no_unit_";
      const key = `${item.food.id}::${unitKey}`;
      const group = foodGroups.get(key) || [];
      group.push(item);
      foodGroups.set(key, group);
    } else {
      // No linked food in Mealie — but parser may have enriched with a name
      const rawText = item.display || item.note;
      const foodName = (item.food?.name || rawText).toLowerCase();
      const unitStr = item.unit
        ? item.unit.abbreviation || item.unit.name
        : "";
      const qty = item.quantity || 0;
      const quantityDisplay = qty
        ? unitStr
          ? `${qty} ${unitStr}`
          : `${qty}`
        : unitStr || "";
      const display = quantityDisplay
        ? `${foodName} — ${quantityDisplay}`
        : foodName;
      const category =
        matchCategory(foodName) || matchCategory(rawText) || item.label?.name;
      result.push({
        ...item,
        sourceIds: [item.id],
        mergedQuantity: qty,
        mergedDisplay: display,
        foodName,
        quantityDisplay,
        unitName: unitStr,
        rawTexts: buildRawTexts([item], recipeLookup),
        parsedCategory: category || undefined,
        recipes: collectRecipes([item], recipeLookup),
      });
    }
  }

  for (const group of foodGroups.values()) {
    const first = group[0];
    const totalQty = group.reduce((sum, i) => sum + (i.quantity || 0), 0);
    const unitStr = first.unit
      ? first.unit.abbreviation || first.unit.name
      : "";
    const foodName = (first.food?.name || first.note).toLowerCase();
    const quantityDisplay = totalQty
      ? unitStr
        ? `${totalQty} ${unitStr}`
        : `${totalQty}`
      : "";
    const display = quantityDisplay
      ? `${foodName} — ${quantityDisplay}`
      : foodName;
    // Prefer keyword match (more specific) over Mealie label (e.g. "Dairy & Eggs")
    const category =
      matchCategory(foodName) || first.label?.name;

    result.push({
      ...first,
      sourceIds: group.map((i) => i.id),
      mergedQuantity: totalQty,
      mergedDisplay: display,
      foodName,
      quantityDisplay,
      unitName: unitStr,
      rawTexts: buildRawTexts(group, recipeLookup),
      parsedCategory: category || undefined,
      recipes: collectRecipes(group, recipeLookup),
    });
  }

  return result;
}

function groupByCategory(
  items: MergedShoppingListItem[]
): { label: string; color: string; items: MergedShoppingListItem[] }[] {
  const groups = new Map<string, MergedShoppingListItem[]>();
  const groupColors = new Map<string, string>();

  for (const item of items) {
    // Priority: parsed category (keyword match) > Mealie label > Other
    const rawLabel = item.parsedCategory || item.label?.name || "Other";
    const label = LABEL_ALIASES[rawLabel.toLowerCase()] || rawLabel;
    const existing = groups.get(label) || [];
    existing.push(item);
    groups.set(label, existing);
    // Prefer a Mealie-assigned color; fall back to the category default.
    if (!groupColors.has(label) && item.label?.color) {
      groupColors.set(label, item.label.color);
    }
  }

  // Sort: named labels first alphabetically, "Other" last
  const entries = Array.from(groups.entries());
  entries.sort(([a], [b]) => {
    if (a === "Other") return 1;
    if (b === "Other") return -1;
    return a.localeCompare(b);
  });

  return entries.map(([label, items]) => ({
    label,
    color:
      groupColors.get(label) || CATEGORY_COLORS[label] || CATEGORY_COLORS.Other,
    items,
  }));
}
