import {
  Recipe,
  RecipeSummary,
  RecipeComment,
  PaginatedResponse,
  MealPlanEntry,
  ShoppingListSummary,
  ShoppingList,
  Cookbook,
  ParsedIngredient,
  CategoryOrTag,
  HouseholdMember,
  InviteToken,
  HouseholdPreferences,
  HouseholdStatistics,
} from "./types";

const MEALIE_URL = process.env.MEALIE_URL!;

// Token can be set at runtime by server components that read from cookies
let _runtimeToken: string | null = null;

export function setRuntimeToken(token: string | null) {
  _runtimeToken = token;
}

function getHeaders(): Record<string, string> {
  const token = _runtimeToken || process.env.MEALIE_TOKEN;
  if (!token) throw new Error("Not authenticated");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

async function mealieGet(path: string, opts?: { revalidate?: number; cache?: RequestCache }) {
  const headers = await getHeaders();
  return fetch(`${MEALIE_URL}${path}`, {
    headers,
    ...(opts?.cache ? { cache: opts.cache } : opts?.revalidate !== undefined ? { next: { revalidate: opts.revalidate } } : {}),
  });
}

async function mealiePost(path: string, body?: unknown) {
  const headers = await getHeaders();
  return fetch(`${MEALIE_URL}${path}`, {
    method: "POST",
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

async function mealiePut(path: string, body: unknown) {
  const headers = await getHeaders();
  return fetch(`${MEALIE_URL}${path}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  });
}

async function mealiePatch(path: string, body: unknown) {
  const headers = await getHeaders();
  return fetch(`${MEALIE_URL}${path}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify(body),
  });
}

async function mealieDelete(path: string) {
  const headers = await getHeaders();
  return fetch(`${MEALIE_URL}${path}`, { method: "DELETE", headers });
}

// Recipes

export async function getRecipes(
  page = 1,
  perPage = 30
): Promise<PaginatedResponse<RecipeSummary[]>> {
  const res = await mealieGet(
    `/api/recipes?page=${page}&perPage=${perPage}&orderBy=dateUpdated&orderDirection=desc`,
    { revalidate: 60 }
  );
  if (!res.ok) throw new Error(`Failed to fetch recipes: ${res.status}`);
  return res.json();
}

export async function getRecipe(slug: string): Promise<Recipe> {
  const res = await mealieGet(`/api/recipes/${slug}`, { revalidate: 60 });
  if (!res.ok) throw new Error(`Failed to fetch recipe ${slug}: ${res.status}`);
  return res.json();
}

export function getRecipeImageUrl(recipeId: string): string {
  return `/api/recipes/${recipeId}/image`;
}

export async function scrapeRecipeImage(slug: string, imageUrl: string): Promise<void> {
  const res = await mealiePost(`/api/recipes/${slug}/image`, { url: imageUrl });
  if (!res.ok) throw new Error(`Failed to set recipe image: ${res.status}`);
}

export async function createRecipeFromImage(formData: FormData): Promise<string> {
  const token = _runtimeToken || process.env.MEALIE_TOKEN;
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(`${MEALIE_URL}/api/recipes/create/image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
  if (!res.ok) throw new Error(`Failed to create recipe from image: ${res.status}`);
  return res.json();
}

export async function createRecipeFromUrl(url: string): Promise<string> {
  const res = await mealiePost("/api/recipes/create-url", { url, includeTags: true });
  if (!res.ok) throw new Error(`Failed to import recipe from URL: ${res.status}`);
  return res.json();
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
  const createRes = await mealiePost("/api/recipes", { name: data.name });
  if (!createRes.ok) throw new Error(`Failed to create recipe: ${createRes.status}`);

  const slug: string = await createRes.json();

  if (
    data.description ||
    data.recipeIngredient?.length ||
    data.recipeInstructions?.length ||
    data.prepTime ||
    data.cookTime ||
    data.totalTime ||
    data.recipeYield
  ) {
    const patchRes = await mealiePatch(`/api/recipes/${slug}`, {
      description: data.description || "",
      recipeIngredient: data.recipeIngredient || [],
      recipeInstructions: data.recipeInstructions || [],
      prepTime: data.prepTime || null,
      cookTime: data.cookTime || null,
      totalTime: data.totalTime || null,
      recipeYield: data.recipeYield || null,
    });
    if (!patchRes.ok) throw new Error(`Failed to update recipe: ${patchRes.status}`);
  }

  return slug;
}

// Cookbooks

export async function getCookbooks(): Promise<PaginatedResponse<Cookbook[]>> {
  const res = await mealieGet(
    "/api/households/cookbooks?perPage=-1&orderBy=position&orderDirection=asc",
    { revalidate: 60 }
  );
  if (!res.ok) throw new Error(`Failed to fetch cookbooks: ${res.status}`);
  return res.json();
}

export async function getCookbook(id: string): Promise<Cookbook> {
  const res = await mealieGet(`/api/households/cookbooks/${id}`, { revalidate: 60 });
  if (!res.ok) throw new Error(`Failed to fetch cookbook ${id}: ${res.status}`);
  return res.json();
}

export async function getRecipesByFilter(
  queryFilter: string,
  page = 1,
  perPage = 50
): Promise<PaginatedResponse<RecipeSummary[]>> {
  const res = await mealieGet(
    `/api/recipes?page=${page}&perPage=${perPage}&queryFilter=${encodeURIComponent(queryFilter)}&orderBy=name&orderDirection=asc`,
    { revalidate: 60 }
  );
  if (!res.ok) throw new Error(`Failed to fetch recipes by filter: ${res.status}`);
  return res.json();
}

// Meal Planner

export async function getMealPlans(
  startDate: string,
  endDate: string
): Promise<PaginatedResponse<MealPlanEntry[]>> {
  const res = await mealieGet(
    `/api/households/mealplans?start_date=${startDate}&end_date=${endDate}&perPage=-1&orderBy=date&orderDirection=asc`,
    { revalidate: 30 }
  );
  if (!res.ok) throw new Error(`Failed to fetch meal plans: ${res.status}`);
  return res.json();
}

// Shopping Lists

export async function getShoppingLists(): Promise<PaginatedResponse<ShoppingListSummary[]>> {
  const res = await mealieGet("/api/households/shopping/lists?perPage=-1", { revalidate: 30 });
  if (!res.ok) throw new Error(`Failed to fetch shopping lists: ${res.status}`);
  return res.json();
}

export async function getShoppingList(id: string): Promise<ShoppingList> {
  const res = await mealieGet(`/api/households/shopping/lists/${id}`, { revalidate: 0 });
  if (!res.ok) throw new Error(`Failed to fetch shopping list ${id}: ${res.status}`);
  return res.json();
}

export async function addShoppingListItem(
  listId: string,
  note: string
): Promise<void> {
  const res = await mealiePost("/api/households/shopping/items", {
    shoppingListId: listId,
    note,
    checked: false,
  });
  if (!res.ok) throw new Error(`Failed to add shopping list item: ${res.status}`);
}

export async function updateShoppingListItem(
  listId: string,
  itemId: string,
  checked: boolean
): Promise<void> {
  const getRes = await mealieGet(`/api/households/shopping/items/${itemId}`);
  if (!getRes.ok) throw new Error(`Failed to fetch shopping item ${itemId}: ${getRes.status}`);
  const item = await getRes.json();

  const res = await mealiePut(`/api/households/shopping/items/${itemId}`, { ...item, checked });
  if (!res.ok) throw new Error(`Failed to update shopping list item: ${res.status}`);
}

export async function updateShoppingListItemNote(
  itemId: string,
  note: string
): Promise<void> {
  const getRes = await mealieGet(`/api/households/shopping/items/${itemId}`);
  if (!getRes.ok) throw new Error(`Failed to fetch shopping item ${itemId}: ${getRes.status}`);
  const item = await getRes.json();

  const res = await mealiePut(`/api/households/shopping/items/${itemId}`, { ...item, note, display: note });
  if (!res.ok) throw new Error(`Failed to update shopping list item: ${res.status}`);
}

export async function updateShoppingListItemQuantity(
  itemId: string,
  quantity: number
): Promise<void> {
  const getRes = await mealieGet(`/api/households/shopping/items/${itemId}`);
  if (!getRes.ok) throw new Error(`Failed to fetch shopping item ${itemId}: ${getRes.status}`);
  const item = await getRes.json();

  const res = await mealiePut(`/api/households/shopping/items/${itemId}`, { ...item, quantity });
  if (!res.ok) throw new Error(`Failed to update shopping list item quantity: ${res.status}`);
}

export async function deleteShoppingListItem(itemId: string): Promise<void> {
  const res = await mealieDelete(`/api/households/shopping/items/${itemId}`);
  if (!res.ok) throw new Error(`Failed to delete shopping list item: ${res.status}`);
}

// Favourites

export async function getUserFavourites(userId: string): Promise<string[]> {
  const res = await mealieGet(`/api/users/${userId}/favorites`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch favourites: ${res.status}`);
  const data = await res.json();
  return (data.ratings || [])
    .filter((r: { isFavorite: boolean }) => r.isFavorite)
    .map((r: { recipeId: string }) => r.recipeId);
}

export async function addFavourite(userId: string, slug: string): Promise<void> {
  const res = await mealiePost(`/api/users/${userId}/favorites/${slug}`);
  if (!res.ok) throw new Error(`Failed to add favourite: ${res.status}`);
}

export async function removeFavourite(userId: string, slug: string): Promise<void> {
  const res = await mealieDelete(`/api/users/${userId}/favorites/${slug}`);
  if (!res.ok) throw new Error(`Failed to remove favourite: ${res.status}`);
}

// Comments

export async function addComment(recipeId: string, text: string): Promise<RecipeComment> {
  const res = await mealiePost("/api/comments", { recipeId, text });
  if (!res.ok) throw new Error(`Failed to add comment: ${res.status}`);
  return res.json();
}

export async function deleteComment(commentId: string): Promise<void> {
  const res = await mealieDelete(`/api/comments/${commentId}`);
  if (!res.ok) throw new Error(`Failed to delete comment: ${res.status}`);
}

// Mutations

export async function createMealPlanEntry(
  date: string,
  entryType: string,
  recipeId: string | null,
  title?: string
): Promise<MealPlanEntry> {
  const res = await mealiePost("/api/households/mealplans", {
    date, entryType, recipeId, title: title || "", text: "",
  });
  if (!res.ok) throw new Error(`Failed to create meal plan entry: ${res.status}`);
  return res.json();
}

export async function deleteMealPlanEntry(id: number): Promise<void> {
  const res = await mealieDelete(`/api/households/mealplans/${id}`);
  if (!res.ok) throw new Error(`Failed to delete meal plan entry: ${res.status}`);
}

/**
 * Move/update a meal plan entry. Used by drag-and-drop in the planner edit
 * mode to change `date` and/or `entryType` (e.g. lunch -> dinner).
 */
export async function updateMealPlanEntry(
  id: number,
  patch: { date?: string; entryType?: string }
): Promise<void> {
  const res = await mealiePatch(`/api/households/mealplans/${id}`, patch);
  if (!res.ok) throw new Error(`Failed to update meal plan entry: ${res.status}`);
}

export async function searchRecipes(
  query: string
): Promise<PaginatedResponse<RecipeSummary[]>> {
  const res = await mealieGet(
    `/api/recipes?search=${encodeURIComponent(query)}&perPage=10&orderBy=name&orderDirection=asc`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`Failed to search recipes: ${res.status}`);
  return res.json();
}

export async function createShoppingList(name: string): Promise<ShoppingList> {
  const res = await mealiePost("/api/households/shopping/lists", { name });
  if (!res.ok) throw new Error(`Failed to create shopping list: ${res.status}`);
  return res.json();
}

export async function updateRecipeRating(slug: string, rating: number): Promise<void> {
  const res = await mealiePatch(`/api/recipes/${slug}`, { rating });
  if (!res.ok) throw new Error(`Failed to update recipe rating: ${res.status}`);
}

// Ingredient Parser

export async function parseIngredients(ingredients: string[]): Promise<ParsedIngredient[]> {
  const headers = await getHeaders();
  const res = await fetch(`${MEALIE_URL}/api/parser/ingredients`, {
    method: "POST",
    headers,
    body: JSON.stringify({ ingredients, parser: "nlp" }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to parse ingredients: ${res.status}`);
  return res.json();
}

export async function addRecipeToShoppingList(
  listId: string,
  recipeId: string
): Promise<ShoppingList> {
  const res = await mealiePost(
    `/api/households/shopping/lists/${listId}/recipe/${recipeId}`
  );
  if (!res.ok) throw new Error(`Failed to add recipe to shopping list: ${res.status}`);
  return res.json();
}

// Categories & Tags

export async function getCategories(): Promise<PaginatedResponse<CategoryOrTag[]>> {
  const res = await mealieGet(
    "/api/organizers/categories?perPage=-1&orderBy=name&orderDirection=asc",
    { revalidate: 60 }
  );
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`);
  return res.json();
}

export async function getTags(): Promise<PaginatedResponse<CategoryOrTag[]>> {
  const res = await mealieGet(
    "/api/organizers/tags?perPage=-1&orderBy=name&orderDirection=asc",
    { revalidate: 60 }
  );
  if (!res.ok) throw new Error(`Failed to fetch tags: ${res.status}`);
  return res.json();
}

export async function createCategory(name: string): Promise<CategoryOrTag> {
  const res = await mealiePost("/api/organizers/categories", { name });
  if (!res.ok) throw new Error(`Failed to create category: ${res.status}`);
  return res.json();
}

export async function createTag(name: string): Promise<CategoryOrTag> {
  const res = await mealiePost("/api/organizers/tags", { name });
  if (!res.ok) throw new Error(`Failed to create tag: ${res.status}`);
  return res.json();
}

export async function updateCategory(id: string, name: string): Promise<CategoryOrTag> {
  const res = await mealiePut(`/api/organizers/categories/${id}`, { id, name });
  if (!res.ok) throw new Error(`Failed to update category: ${res.status}`);
  return res.json();
}

export async function updateTag(id: string, name: string): Promise<CategoryOrTag> {
  const res = await mealiePut(`/api/organizers/tags/${id}`, { id, name });
  if (!res.ok) throw new Error(`Failed to update tag: ${res.status}`);
  return res.json();
}

export async function deleteCategory(id: string): Promise<void> {
  const res = await mealieDelete(`/api/organizers/categories/${id}`);
  if (!res.ok) throw new Error(`Failed to delete category: ${res.status}`);
}

export async function deleteTag(id: string): Promise<void> {
  const res = await mealieDelete(`/api/organizers/tags/${id}`);
  if (!res.ok) throw new Error(`Failed to delete tag: ${res.status}`);
}

export async function updateRecipeTags(
  slug: string,
  tags: { id: string; name: string; slug: string }[]
): Promise<void> {
  const res = await mealiePatch(`/api/recipes/${slug}`, { tags });
  if (!res.ok) throw new Error(`Failed to update recipe tags: ${res.status}`);
}

export async function updateRecipeCategories(
  slug: string,
  categories: { id: string; name: string; slug: string }[]
): Promise<void> {
  const res = await mealiePatch(`/api/recipes/${slug}`, { recipeCategory: categories });
  if (!res.ok) throw new Error(`Failed to update recipe categories: ${res.status}`);
}

export async function patchRecipe(
  slug: string,
  patch: Record<string, unknown>
): Promise<void> {
  const res = await mealiePatch(`/api/recipes/${slug}`, patch);
  if (!res.ok) throw new Error(`Failed to patch recipe: ${res.status}`);
}

export async function updateRecipeInstructions(
  slug: string,
  instructions: ReadonlyArray<unknown>
): Promise<void> {
  const res = await mealiePatch(`/api/recipes/${slug}`, {
    recipeInstructions: instructions,
  });
  if (!res.ok)
    throw new Error(`Failed to update recipe instructions: ${res.status}`);
}

export async function updateRecipeIngredients(
  slug: string,
  // Ingredients are accepted as Mealie's loose shape; the server tolerates
  // unset id/referenceId fields (it generates new ones for new entries).
  ingredients: ReadonlyArray<unknown>
): Promise<void> {
  const res = await mealiePatch(`/api/recipes/${slug}`, {
    recipeIngredient: ingredients,
  });
  if (!res.ok)
    throw new Error(`Failed to update recipe ingredients: ${res.status}`);
}

// Household Members

export async function getHouseholdMembers(): Promise<PaginatedResponse<HouseholdMember[]>> {
  const res = await mealieGet("/api/households/members?perPage=50", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch household members: ${res.status}`);
  return res.json();
}

export async function getInviteTokens(): Promise<InviteToken[]> {
  const res = await mealieGet("/api/households/invitations", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch invite tokens: ${res.status}`);
  return res.json();
}

export async function createInviteToken(uses: number): Promise<InviteToken> {
  const res = await mealiePost("/api/households/invitations", { uses });
  if (!res.ok) throw new Error(`Failed to create invite token: ${res.status}`);
  return res.json();
}

export async function getHouseholdPreferences(): Promise<HouseholdPreferences> {
  const res = await mealieGet("/api/households/preferences", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch household preferences: ${res.status}`);
  return res.json();
}

export async function updateHouseholdPreferences(
  prefs: Partial<HouseholdPreferences>
): Promise<HouseholdPreferences> {
  const res = await mealiePut("/api/households/preferences", prefs);
  if (!res.ok) throw new Error(`Failed to update household preferences: ${res.status}`);
  return res.json();
}

export async function getHouseholdStatistics(): Promise<HouseholdStatistics> {
  const res = await mealieGet("/api/households/statistics", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch household statistics: ${res.status}`);
  return res.json();
}

export async function updateMemberPermissions(
  userId: string,
  permissions: {
    canInvite: boolean;
    canManage: boolean;
    canOrganize: boolean;
  }
): Promise<void> {
  const res = await mealiePut("/api/households/permissions", {
    userId,
    ...permissions,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const msg = body?.detail || `Failed to update permissions: ${res.status}`;
    throw new Error(msg);
  }
}
