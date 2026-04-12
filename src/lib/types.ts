export interface RecipeIngredient {
  quantity: number | null;
  unit: { name: string } | null;
  food: { name: string } | null;
  note: string;
  isFood: boolean;
  disableAmount: boolean;
  display: string;
  title: string | null;
  originalText: string | null;
  referenceId: string;
}

export interface RecipeInstruction {
  id: string;
  title: string;
  text: string;
}

export interface RecipeSummary {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  totalTime: string | null;
  prepTime: string | null;
  cookTime: string | null;
  performTime: string | null;
  recipeServings: number | null;
  recipeYieldQuantity: number | null;
  recipeYield: string | null;
  recipeCategory: { id: string; name: string; slug: string }[];
  tags: { id: string; name: string; slug: string }[];
  rating: number | null;
  dateAdded: string;
  dateUpdated: string;
}

export interface Recipe extends RecipeSummary {
  recipeIngredient: RecipeIngredient[];
  recipeInstructions: RecipeInstruction[];
  orgURL: string | null;
  tools: { id: string; name: string; slug: string; onHand: boolean }[];
  notes: { title: string; text: string }[];
}

export interface PaginatedResponse<T> {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  items: T;
  next: string | null;
  previous: string | null;
}
