import {
  Recipe,
  RecipeSummary,
  PaginatedResponse,
  MealPlanEntry,
  ShoppingListSummary,
  ShoppingList,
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
