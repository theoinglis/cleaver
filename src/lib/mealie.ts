import { Recipe, RecipeSummary, PaginatedResponse } from "./types";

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
