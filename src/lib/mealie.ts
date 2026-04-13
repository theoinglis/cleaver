import {
  Recipe,
  RecipeSummary,
  PaginatedResponse,
  MealPlanEntry,
  ShoppingListSummary,
  ShoppingList,
  Cookbook,
  ParsedIngredient,
  CategoryOrTag,
} from "./types";

const MEALIE_URL = process.env.MEALIE_URL!;
const MEALIE_TOKEN = process.env.MEALIE_TOKEN!;

const headers = {
  Authorization: `Bearer ${MEALIE_TOKEN}`,
  "Content-Type": "application/json",
};

export async function getRecipes(
  page = 1,
  perPage = 30
): Promise<PaginatedResponse<RecipeSummary[]>> {
  const url = `${MEALIE_URL}/api/recipes?page=${page}&perPage=${perPage}&orderBy=dateUpdated&orderDirection=desc`;
  const res = await fetch(url, { headers, next: { revalidate: 60 } });

  if (!res.ok) {
    throw new Error(`Failed to fetch recipes: ${res.status}`);
  }

  return res.json();
}

export async function getRecipe(slug: string): Promise<Recipe> {
  const url = `${MEALIE_URL}/api/recipes/${slug}`;
  const res = await fetch(url, { headers, next: { revalidate: 60 } });

  if (!res.ok) {
    throw new Error(`Failed to fetch recipe ${slug}: ${res.status}`);
  }

  return res.json();
}

export function getRecipeImageUrl(recipeId: string): string {
  return `/api/recipes/${recipeId}/image`;
}

export async function createRecipeFromUrl(url: string): Promise<string> {
  const res = await fetch(`${MEALIE_URL}/api/recipes/create-url`, {
    method: "POST",
    headers,
    body: JSON.stringify({ url, includeTags: true }),
  });

  if (!res.ok) {
    throw new Error(`Failed to import recipe from URL: ${res.status}`);
  }

  return res.json(); // returns slug
}

export async function createRecipe(data: {
  name: string;
  description?: string;
  recipeIngredient?: { note: string }[];
  recipeInstructions?: { text: string }[];
  prepTime?: string;
  cookTime?: string;
  totalTime?: string;
  recipeYield?: string;
}): Promise<string> {
  // Mealie creates a stub recipe with just the name, then we PATCH the rest
  const createRes = await fetch(`${MEALIE_URL}/api/recipes`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name: data.name }),
  });

  if (!createRes.ok) {
    throw new Error(`Failed to create recipe: ${createRes.status}`);
  }

  const slug: string = await createRes.json();

  // Now patch with the full data
  if (
    data.description ||
    data.recipeIngredient?.length ||
    data.recipeInstructions?.length ||
    data.prepTime ||
    data.cookTime ||
    data.totalTime ||
    data.recipeYield
  ) {
    const patchRes = await fetch(`${MEALIE_URL}/api/recipes/${slug}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        description: data.description || "",
        recipeIngredient: data.recipeIngredient || [],
        recipeInstructions: data.recipeInstructions || [],
        prepTime: data.prepTime || null,
        cookTime: data.cookTime || null,
        totalTime: data.totalTime || null,
        recipeYield: data.recipeYield || null,
      }),
    });

    if (!patchRes.ok) {
      throw new Error(`Failed to update recipe: ${patchRes.status}`);
    }
  }

  return slug;
}

// Cookbooks

export async function getCookbooks(): Promise<PaginatedResponse<Cookbook[]>> {
  const url = `${MEALIE_URL}/api/households/cookbooks?perPage=-1&orderBy=position&orderDirection=asc`;
  const res = await fetch(url, { headers, next: { revalidate: 60 } });

  if (!res.ok) {
    throw new Error(`Failed to fetch cookbooks: ${res.status}`);
  }

  return res.json();
}

export async function getCookbook(id: string): Promise<Cookbook> {
  const url = `${MEALIE_URL}/api/households/cookbooks/${id}`;
  const res = await fetch(url, { headers, next: { revalidate: 60 } });

  if (!res.ok) {
    throw new Error(`Failed to fetch cookbook ${id}: ${res.status}`);
  }

  return res.json();
}

export async function getRecipesByFilter(
  queryFilter: string,
  page = 1,
  perPage = 50
): Promise<PaginatedResponse<RecipeSummary[]>> {
  const url = `${MEALIE_URL}/api/recipes?page=${page}&perPage=${perPage}&queryFilter=${encodeURIComponent(queryFilter)}&orderBy=name&orderDirection=asc`;
  const res = await fetch(url, { headers, next: { revalidate: 60 } });

  if (!res.ok) {
    throw new Error(`Failed to fetch recipes by filter: ${res.status}`);
  }

  return res.json();
}

// Meal Planner

export async function getMealPlans(
  startDate: string,
  endDate: string
): Promise<PaginatedResponse<MealPlanEntry[]>> {
  const url = `${MEALIE_URL}/api/households/mealplans?start_date=${startDate}&end_date=${endDate}&perPage=-1&orderBy=date&orderDirection=asc`;
  const res = await fetch(url, { headers, next: { revalidate: 30 } });

  if (!res.ok) {
    throw new Error(`Failed to fetch meal plans: ${res.status}`);
  }

  return res.json();
}

// Shopping Lists

export async function getShoppingLists(): Promise<
  PaginatedResponse<ShoppingListSummary[]>
> {
  const url = `${MEALIE_URL}/api/households/shopping/lists?perPage=-1`;
  const res = await fetch(url, { headers, next: { revalidate: 30 } });

  if (!res.ok) {
    throw new Error(`Failed to fetch shopping lists: ${res.status}`);
  }

  return res.json();
}

export async function getShoppingList(id: string): Promise<ShoppingList> {
  const url = `${MEALIE_URL}/api/households/shopping/lists/${id}`;
  const res = await fetch(url, { headers, next: { revalidate: 0 } });

  if (!res.ok) {
    throw new Error(`Failed to fetch shopping list ${id}: ${res.status}`);
  }

  return res.json();
}

export async function updateShoppingListItem(
  listId: string,
  itemId: string,
  checked: boolean
): Promise<void> {
  const itemUrl = `${MEALIE_URL}/api/households/shopping/items/${itemId}`;

  // Fetch the full item first so we don't lose fields on PUT
  const getRes = await fetch(itemUrl, { headers });
  if (!getRes.ok) {
    throw new Error(`Failed to fetch shopping item ${itemId}: ${getRes.status}`);
  }
  const item = await getRes.json();

  const res = await fetch(itemUrl, {
    method: "PUT",
    headers,
    body: JSON.stringify({ ...item, checked }),
  });

  if (!res.ok) {
    throw new Error(`Failed to update shopping list item: ${res.status}`);
  }
}

// Mutations

export async function createMealPlanEntry(
  date: string,
  entryType: string,
  recipeId: string | null,
  title?: string
): Promise<MealPlanEntry> {
  const url = `${MEALIE_URL}/api/households/mealplans`;
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ date, entryType, recipeId, title: title || "", text: "" }),
  });

  if (!res.ok) {
    throw new Error(`Failed to create meal plan entry: ${res.status}`);
  }

  return res.json();
}

export async function deleteMealPlanEntry(id: number): Promise<void> {
  const url = `${MEALIE_URL}/api/households/mealplans/${id}`;
  const res = await fetch(url, { method: "DELETE", headers });

  if (!res.ok) {
    throw new Error(`Failed to delete meal plan entry: ${res.status}`);
  }
}

export async function searchRecipes(
  query: string
): Promise<PaginatedResponse<RecipeSummary[]>> {
  const url = `${MEALIE_URL}/api/recipes?search=${encodeURIComponent(query)}&perPage=10&orderBy=name&orderDirection=asc`;
  const res = await fetch(url, { headers, cache: "no-store" });

  if (!res.ok) {
    throw new Error(`Failed to search recipes: ${res.status}`);
  }

  return res.json();
}

export async function createShoppingList(name: string): Promise<ShoppingList> {
  const url = `${MEALIE_URL}/api/households/shopping/lists`;
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ name }),
  });

  if (!res.ok) {
    throw new Error(`Failed to create shopping list: ${res.status}`);
  }

  return res.json();
}

export async function updateRecipeRating(
  slug: string,
  rating: number
): Promise<void> {
  const res = await fetch(`${MEALIE_URL}/api/recipes/${slug}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ rating }),
  });

  if (!res.ok) {
    throw new Error(`Failed to update recipe rating: ${res.status}`);
  }
}

// Ingredient Parser

export async function parseIngredients(
  ingredients: string[]
): Promise<ParsedIngredient[]> {
  const res = await fetch(`${MEALIE_URL}/api/parser/ingredients`, {
    method: "POST",
    headers,
    body: JSON.stringify({ ingredients, parser: "nlp" }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to parse ingredients: ${res.status}`);
  }

  return res.json();
}

export async function addRecipeToShoppingList(
  listId: string,
  recipeId: string
): Promise<ShoppingList> {
  const url = `${MEALIE_URL}/api/households/shopping/lists/${listId}/recipe/${recipeId}`;
  const res = await fetch(url, { method: "POST", headers });

  if (!res.ok) {
    throw new Error(`Failed to add recipe to shopping list: ${res.status}`);
  }

  return res.json();
}

// Categories & Tags

export async function getCategories(): Promise<PaginatedResponse<CategoryOrTag[]>> {
  const res = await fetch(
    `${MEALIE_URL}/api/organizers/categories?perPage=-1&orderBy=name&orderDirection=asc`,
    { headers, next: { revalidate: 60 } }
  );
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`);
  return res.json();
}

export async function getTags(): Promise<PaginatedResponse<CategoryOrTag[]>> {
  const res = await fetch(
    `${MEALIE_URL}/api/organizers/tags?perPage=-1&orderBy=name&orderDirection=asc`,
    { headers, next: { revalidate: 60 } }
  );
  if (!res.ok) throw new Error(`Failed to fetch tags: ${res.status}`);
  return res.json();
}

export async function createCategory(name: string): Promise<CategoryOrTag> {
  const res = await fetch(`${MEALIE_URL}/api/organizers/categories`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(`Failed to create category: ${res.status}`);
  return res.json();
}

export async function createTag(name: string): Promise<CategoryOrTag> {
  const res = await fetch(`${MEALIE_URL}/api/organizers/tags`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(`Failed to create tag: ${res.status}`);
  return res.json();
}

export async function updateCategory(id: string, name: string): Promise<CategoryOrTag> {
  const res = await fetch(`${MEALIE_URL}/api/organizers/categories/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ id, name }),
  });
  if (!res.ok) throw new Error(`Failed to update category: ${res.status}`);
  return res.json();
}

export async function updateTag(id: string, name: string): Promise<CategoryOrTag> {
  const res = await fetch(`${MEALIE_URL}/api/organizers/tags/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ id, name }),
  });
  if (!res.ok) throw new Error(`Failed to update tag: ${res.status}`);
  return res.json();
}

export async function deleteCategory(id: string): Promise<void> {
  const res = await fetch(`${MEALIE_URL}/api/organizers/categories/${id}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) throw new Error(`Failed to delete category: ${res.status}`);
}

export async function deleteTag(id: string): Promise<void> {
  const res = await fetch(`${MEALIE_URL}/api/organizers/tags/${id}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) throw new Error(`Failed to delete tag: ${res.status}`);
}

export async function updateRecipeTags(
  slug: string,
  tags: { id: string; name: string; slug: string }[]
): Promise<void> {
  const res = await fetch(`${MEALIE_URL}/api/recipes/${slug}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ tags }),
  });
  if (!res.ok) throw new Error(`Failed to update recipe tags: ${res.status}`);
}

export async function updateRecipeCategories(
  slug: string,
  categories: { id: string; name: string; slug: string }[]
): Promise<void> {
  const res = await fetch(`${MEALIE_URL}/api/recipes/${slug}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ recipeCategory: categories }),
  });
  if (!res.ok) throw new Error(`Failed to update recipe categories: ${res.status}`);
}
