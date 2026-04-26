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

export interface RecipeComment {
  id: string;
  recipeId: string;
  text: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  user: {
    id: string;
    username: string;
    admin: boolean;
    fullName: string;
  };
}

export interface Recipe extends RecipeSummary {
  recipeIngredient: RecipeIngredient[];
  recipeInstructions: RecipeInstruction[];
  orgURL: string | null;
  tools: { id: string; name: string; slug: string; onHand: boolean }[];
  notes: { title: string; text: string }[];
  comments: RecipeComment[];
}

export interface MealPlanEntry {
  id: number;
  date: string;
  entryType: string;
  title: string;
  text: string;
  recipeId: string | null;
  recipe: RecipeSummary | null;
  householdId: string;
  userId: string;
}

export interface ShoppingListSummary {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  householdId: string;
}

export interface ShoppingListItemRecipeRef {
  recipeId: string;
  recipeQuantity: number;
  recipeScale: number;
  recipeNote: string;
}

export interface ShoppingListItem {
  id: string;
  quantity: number;
  unit: { id: string; name: string; abbreviation: string } | null;
  food: { id: string; name: string } | null;
  note: string;
  checked: boolean;
  display: string;
  shoppingListId: string;
  isFood: boolean;
  labelId: string | null;
  label: { id: string; name: string; color: string } | null;
  recipeReferences: ShoppingListItemRecipeRef[];
  updatedAt: string;
}

export interface MergedShoppingListItem extends ShoppingListItem {
  sourceIds: string[];
  mergedQuantity: number;
  mergedDisplay: string;
  foodName: string;
  quantityDisplay: string;
  unitName: string;
  rawTexts: {
    /** Optional scale prefix like "2" — rendered as "2× " in front of body. */
    prefix?: string;
    /** Cleaned ingredient text, e.g. "100g feta, cubed". */
    body: string;
    recipeName?: string;
    recipeSlug?: string;
  }[];
  parsedCategory?: string;
  recipes: { recipeId: string; name: string; slug: string }[];
}

export interface ParsedIngredient {
  input: string;
  confidence: {
    average: number;
    quantity: number | null;
    unit: number | null;
    food: number | null;
  };
  ingredient: {
    quantity: number | null;
    unit: { id: string; name: string; abbreviation: string } | null;
    food: {
      id: string;
      name: string;
      labelId: string | null;
      label: { id: string; name: string; color: string } | null;
    } | null;
    note: string;
    display: string;
  };
}

export interface ShoppingListRecipeRef {
  recipeId: string;
  recipeQuantity: number;
  recipe: { id: string; name: string; slug: string; image: string | null };
}

export interface ShoppingList extends ShoppingListSummary {
  listItems: ShoppingListItem[];
  recipeReferences: ShoppingListRecipeRef[];
}

export interface Cookbook {
  id: string;
  name: string;
  description: string;
  slug: string;
  position: number;
  public: boolean;
  queryFilterString: string;
}

export interface CategoryOrTag {
  id: string;
  groupId: string;
  name: string;
  slug: string;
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

// User & Auth types

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  admin: boolean;
  group: string;
  household: string;
  groupId: string;
  groupSlug: string;
  householdId: string;
  householdSlug: string;
  authMethod: "Mealie" | "LDAP" | "OIDC";
  advanced: boolean;
  canInvite: boolean;
  canManage: boolean;
  canManageHousehold: boolean;
  canOrganize: boolean;
  cacheKey: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
}

// Household member management

export interface HouseholdMember {
  id: string;
  username: string;
  fullName: string;
  email: string;
  authMethod: "Mealie" | "LDAP" | "OIDC";
  admin: boolean;
  group: string;
  household: string;
  advanced: boolean;
  canInvite: boolean;
  canManage: boolean;
  canManageHousehold: boolean;
  canOrganize: boolean;
  groupId: string;
  groupSlug: string;
  householdId: string;
  householdSlug: string;
  tokens: { name: string; id: number; createdAt: string }[];
  cacheKey: string;
}

export interface InviteToken {
  token: string;
  usesLeft: number;
  groupId: string;
  householdId: string;
}

export interface HouseholdPreferences {
  id: string;
  privateHousehold: boolean;
  lockRecipeEditsFromOtherHouseholds: boolean;
  firstDayOfWeek: number;
  recipePublic: boolean;
  recipeShowNutrition: boolean;
  recipeShowAssets: boolean;
  recipeLandscapeView: boolean;
  recipeDisableComments: boolean;
}

export interface HouseholdStatistics {
  totalRecipes: number;
  totalUsers: number;
  totalCategories: number;
  totalTags: number;
  totalTools: number;
}
