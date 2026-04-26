import { getRecipe, parseIngredients } from "@/lib/mealie";
import {
  ShoppingListItem,
  MergedShoppingListItem,
  ShoppingListRecipeRef,
  ParsedIngredient,
} from "@/lib/types";

/**
 * Pure helpers for turning Mealie's raw shopping list items into the
 * structured (food + quantity) display the UI uses. Shared between the
 * shopping list detail page and the home dashboard summary so both surfaces
 * show the same parsed text — e.g. "tomato — 3" rather than the raw
 * "3 tomatoes from Pasta Sauce".
 */

// Keyword-based category fallback when the parser doesn't return a label.
// Kept in sync with the shopping detail page; if you add a category here,
// also add a colour to CATEGORY_COLORS below.
export const CATEGORY_KEYWORDS: Record<string, string[]> = {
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
    "burger",
    "burgers",
    "patty",
    "patties",
    "meatball",
    "salami",
    "chorizo",
    "prosciutto",
    "pancetta",
    "pepperoni",
    "kielbasa",
    "frankfurter",
    "hot dog",
    "veal",
    "rabbit",
    "liver",
    "kidney",
    "oxtail",
    "shank",
    "shoulder",
    "loin",
    "ribeye",
    "sirloin",
    "tenderloin",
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
    "rolls",
    "bun",
    "buns",
    "burger bun",
    "brioche bun",
    "hot dog bun",
    "slider bun",
    "baguette",
    "naan",
    "pitta",
    "pita",
    "tortilla",
    "wrap",
    "wraps",
    "crumpet",
    "muffin",
    "croissant",
    "brioche",
    "sourdough",
    "flatbread",
    "chapati",
    "roti",
    "ciabatta",
    "focaccia",
    "english muffin",
    "bagel",
    "pretzel",
    "scone",
    "cake",
    "doughnut",
    "donut",
    "danish",
    "pastry",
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
    "noodles",
    "gnocchi",
    "ravioli",
    "tortellini",
    "lasagne",
    "lasagna",
    "spaghetti",
    "tagliatelle",
    "fettuccine",
    "linguine",
    "penne",
    "rigatoni",
    "fusilli",
    "macaroni",
    "orzo",
    "polenta",
    "bulgur",
    "barley",
    "farro",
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
  "Dips & Spreads": [
    "hummus",
    "houmous",
    "guacamole",
    "tzatziki",
    "raita",
    "baba ganoush",
    "salsa",
    "pesto",
    "tapenade",
    "aioli",
    "harissa",
    "chutney",
    "relish",
    "pickle",
    "olives",
    "sun-dried tomato",
  ],
};

// Default colors per category — used when no Mealie label is available.
export const CATEGORY_COLORS: Record<string, string> = {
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
// Mealie labels take priority, so we map our keyword categories to match.
export const LABEL_ALIASES: Record<string, string> = {
  produce: "Vegetables & Greens",
  "fruits & vegetables": "Vegetables & Greens",
  fruit: "Fruit",
  "fresh produce": "Vegetables & Greens",
  "herbs & spices": "Spices",
  spices: "Spices",
  seasonings: "Spices",
  herbs: "Herbs",
  "cooking oils": "Pantry",
  "oils & vinegars": "Pantry",
  condiments: "Pantry",
  grains: "Pantry",
  "pasta & grains": "Pantry",
  "canned goods": "Pantry",
  baking: "Pantry",
  "milk & cheese": "Dairy",
  cheese: "Dairy",
  butter: "Dairy",
  cream: "Dairy",
  yogurt: "Dairy",
  "eggs & dairy": "Eggs",
  eggs: "Eggs",
  poultry: "Meat",
  "red meat": "Meat",
  seafood: "Fish",
  bread: "Bakery",
  beverages: "Drinks",
};

/**
 * When Mealie scales a recipe into a shopping list (e.g. 2× servings of a
 * "100g feta" line), it doesn't rewrite the display string — it just
 * prepends the new multiplier, leaving you with `"200 100g feta, cubed"`.
 * If we feed that to the parser it reads `200` as the quantity and `100g`
 * as a unit (which doesn't exist), losing the real grams unit. Strip the
 * leading multiplier before parsing whenever it matches the item's
 * already-set quantity.
 */
export function stripLeadingMultiplier(
  text: string,
  quantity: number | null | undefined
): string {
  if (!quantity || quantity <= 0) return text;
  const m = text.match(/^(\d+(?:\.\d+)?)\s+([\s\S]*)$/);
  if (!m) return text;
  const leadingNum = parseFloat(m[1]);
  if (Math.abs(leadingNum - quantity) > 0.001) return text;
  return m[2].trim();
}

/**
 * Enrich items that don't have a linked food by calling Mealie's NLP parser.
 * Gives us structured food names and potentially labels for categorisation.
 */
export async function enrichItems(
  items: ShoppingListItem[]
): Promise<ShoppingListItem[]> {
  const unlinked = items.filter((item) => !item.food);
  if (unlinked.length === 0) return items;

  let parsed: ParsedIngredient[] = [];
  try {
    const texts = unlinked.map((item) =>
      stripLeadingMultiplier(item.display || item.note, item.quantity)
    );
    parsed = await parseIngredients(texts);
  } catch {
    // Parser failed — return items as-is, keyword fallback will still work
    return items;
  }

  const parsedMap = new Map<string, ParsedIngredient>();
  unlinked.forEach((item, i) => {
    if (parsed[i]) {
      parsedMap.set(item.id, parsed[i]);
    }
  });

  return items.map((item) => {
    if (item.food) return item;
    const p = parsedMap.get(item.id);
    if (!p?.ingredient?.food) return item;

    // Prefer Mealie's existing quantity over the parser's. After we
    // stripped the leading multiplier, the parser sees the unscaled
    // per-unit quantity (e.g. 100 in "100g feta") — but Mealie's
    // item.quantity holds the already-scaled total (e.g. 200), which is
    // what the user actually needs to buy.
    const hasMealieQuantity =
      typeof item.quantity === "number" && item.quantity > 0;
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
      quantity: hasMealieQuantity
        ? item.quantity
        : (p.ingredient.quantity ?? item.quantity),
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
export function matchCategory(foodName: string): string | null {
  const lower = foodName.toLowerCase();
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

export function collectRecipes(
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
          recipes.push({
            recipeId: ref.recipeId,
            name: info.name,
            slug: info.slug,
          });
        }
      }
    }
  }
  return recipes;
}

function formatScale(scale: number): string {
  if (Math.abs(scale - 0.5) < 0.01) return "½";
  if (Math.abs(scale - 0.25) < 0.01) return "¼";
  if (Math.abs(scale - 0.75) < 0.01) return "¾";
  if (Math.abs(scale - Math.round(scale)) < 0.01) return String(Math.round(scale));
  return scale.toFixed(1);
}

export function buildRawTexts(
  items: ShoppingListItem[],
  recipeLookup: Map<string, { name: string; slug: string }>
): {
  prefix?: string;
  body: string;
  recipeName?: string;
  recipeSlug?: string;
}[] {
  return items.map((item) => {
    // Strip Mealie's pre-baked multiplier prefix so "200 100g feta, cubed"
    // becomes "100g feta, cubed", then prefix it ourselves with the
    // recipe's recipeScale ("2× 100g feta, cubed") which is what makes
    // it readable.
    const original = item.display || item.note;
    const cleaned = stripLeadingMultiplier(original, item.quantity);
    const ref = item.recipeReferences?.[0];

    // Pick the scale prefix:
    //  1. Use Mealie's recipeScale when it's set (cleanest case — happens
    //     for items still linked to a recipe, like the whole-milk row).
    //  2. Fall back: derive the implicit scale by dividing item.quantity
    //     by the per-unit number we can find in the cleaned text. We
    //     restrict the per-unit match to numbers followed by whitespace or
    //     a unit token (g, ml, kg, …) so we don't accidentally pick up
    //     numbers embedded in food names like "5-spice powder". If the
    //     two numbers match, scale is 1× and we hide the prefix.
    let prefix: string | null = null;
    if (ref?.recipeScale && ref.recipeScale > 0) {
      prefix = formatScale(ref.recipeScale);
    } else if (item.quantity && item.quantity > 0) {
      const m = cleaned.match(
        /(\d+(?:\.\d+)?)(?=\s|g\b|gr\b|kg\b|ml\b|cl\b|dl\b|l\b|oz\b|lb\b|cup|tsp|tbsp|gram|liter|litre|ounce|pound|pint|quart|teaspoon|tablespoon)/i
      );
      if (m) {
        const perUnit = parseFloat(m[1]);
        if (
          perUnit > 0 &&
          Math.abs(perUnit - item.quantity) > 0.001
        ) {
          prefix = formatScale(item.quantity / perUnit);
        }
      }
    }

    const recipeInfo = ref ? recipeLookup.get(ref.recipeId) : undefined;
    return {
      prefix: prefix ?? undefined,
      body: cleaned,
      recipeName: recipeInfo?.name,
      recipeSlug: recipeInfo?.slug,
    };
  });
}

export function mergeItems(
  items: ShoppingListItem[],
  recipeLookup: Map<string, { name: string; slug: string }>
): MergedShoppingListItem[] {
  const result: MergedShoppingListItem[] = [];
  const foodGroups = new Map<string, ShoppingListItem[]>();

  for (const item of items) {
    if (item.food?.id) {
      const unitKey = item.unit?.id || "_no_unit_";
      const key = `${item.food.id}::${unitKey}`;
      const group = foodGroups.get(key) || [];
      group.push(item);
      foodGroups.set(key, group);
    } else {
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
    const category = matchCategory(foodName) || first.label?.name;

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

export function groupByCategory(
  items: MergedShoppingListItem[]
): { label: string; color: string; items: MergedShoppingListItem[] }[] {
  const groups = new Map<string, MergedShoppingListItem[]>();
  const groupColors = new Map<string, string>();

  for (const item of items) {
    const rawLabel = item.parsedCategory || item.label?.name || "Other";
    const label = LABEL_ALIASES[rawLabel.toLowerCase()] || rawLabel;
    const existing = groups.get(label) || [];
    existing.push(item);
    groups.set(label, existing);
    if (!groupColors.has(label) && item.label?.color) {
      groupColors.set(label, item.label.color);
    }
  }

  const entries = Array.from(groups.entries());
  entries.sort(([a], [b]) => {
    if (a === "Other") return 1;
    if (b === "Other") return -1;
    return a.localeCompare(b);
  });

  return entries.map(([label, items]) => ({
    label,
    color:
      groupColors.get(label) ||
      CATEGORY_COLORS[label] ||
      CATEGORY_COLORS.Other,
    items,
  }));
}
