"use server";

import {
  createRecipe,
  createRecipeFromUrl,
  createRecipeFromImage,
  scrapeRecipeImage,
  updateRecipeRating,
  updateRecipeTags,
  updateRecipeCategories,
  updateRecipeIngredients,
  updateRecipeInstructions,
  patchRecipe,
  getRecipe,
  parseIngredients,
  addFavourite,
  removeFavourite,
  addComment,
  deleteComment,
} from "@/lib/mealie";
import { getCurrentUser } from "@/lib/auth";
import { initMealieAuth } from "@/lib/mealie-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function setRecipeRatingAction(slug: string, rating: number) {
  await initMealieAuth();
  await updateRecipeRating(slug, rating);
  revalidatePath(`/recipes/${slug}`);
  revalidatePath("/recipes");
}

export async function setRecipeImageFromUrlAction(slug: string, imageUrl: string) {
  await initMealieAuth();
  await scrapeRecipeImage(slug, imageUrl);
  revalidatePath(`/recipes/${slug}`);
  revalidatePath("/recipes");
}

export async function importRecipeFromImageAction(formData: FormData) {
  await initMealieAuth();
  const slug = await createRecipeFromImage(formData);
  revalidatePath("/recipes");
  redirect(`/recipes/${slug}`);
}

export async function importRecipeFromUrlAction(url: string) {
  await initMealieAuth();
  const slug = await createRecipeFromUrl(url);
  revalidatePath("/recipes");
  redirect(`/recipes/${slug}`);
}

export async function updateRecipeTagsAction(
  slug: string,
  tags: { id: string; name: string; slug: string }[]
) {
  await initMealieAuth();
  await updateRecipeTags(slug, tags);
  revalidatePath(`/recipes/${slug}`);
  revalidatePath("/recipes");
}

export async function updateRecipeCategoriesAction(
  slug: string,
  categories: { id: string; name: string; slug: string }[]
) {
  await initMealieAuth();
  await updateRecipeCategories(slug, categories);
  revalidatePath(`/recipes/${slug}`);
  revalidatePath("/recipes");
}

export async function toggleFavouriteAction(slug: string, isFavourite: boolean) {
  await initMealieAuth();
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  if (isFavourite) {
    await removeFavourite(user.id, slug);
  } else {
    await addFavourite(user.id, slug);
  }
  revalidatePath("/recipes");
  revalidatePath(`/recipes/${slug}`);
}

export async function addCommentAction(slug: string, recipeId: string, text: string) {
  await initMealieAuth();
  await addComment(recipeId, text);
  revalidatePath(`/recipes/${slug}`);
}

export async function deleteCommentAction(slug: string, commentId: string) {
  await initMealieAuth();
  await deleteComment(commentId);
  revalidatePath(`/recipes/${slug}`);
}

// ---------- Ingredient editing ----------

/**
 * Add a single free-text ingredient. We run it through Mealie's NLP parser so
 * the row gets a proper structured display (food/quantity/unit) rather than
 * just appearing as raw text.
 */
export async function addIngredientAction(slug: string, text: string) {
  await initMealieAuth();
  const trimmed = text.trim();
  if (!trimmed) return;

  // Parse one entry — fall back to a plain note if parsing fails.
  let parsedEntry: Record<string, unknown> | null = null;
  try {
    const [parsed] = await parseIngredients([trimmed]);
    if (parsed?.ingredient?.food) {
      parsedEntry = {
        ...parsed.ingredient,
        originalText: trimmed,
        display: parsed.ingredient.display || trimmed,
        isFood: true,
        disableAmount: false,
      };
    }
  } catch {
    // ignore — fall through to plain note
  }

  const recipe = await getRecipe(slug);
  const next = [
    ...(recipe.recipeIngredient || []),
    parsedEntry || {
      note: trimmed,
      originalText: trimmed,
      display: trimmed,
      quantity: null,
      unit: null,
      food: null,
      isFood: false,
      disableAmount: true,
    },
  ];
  await updateRecipeIngredients(slug, next);
  revalidatePath(`/recipes/${slug}`);
}

export async function deleteIngredientAction(
  slug: string,
  referenceId: string
) {
  await initMealieAuth();
  const recipe = await getRecipe(slug);
  const next = (recipe.recipeIngredient || []).filter(
    (ing) => ing.referenceId !== referenceId
  );
  await updateRecipeIngredients(slug, next);
  revalidatePath(`/recipes/${slug}`);
}

// ---------- Meta (times + servings) ----------

export async function updateRecipeMetaAction(
  slug: string,
  patch: {
    prepTime?: string | null;
    cookTime?: string | null;
    totalTime?: string | null;
    recipeServings?: number | null;
    recipeYieldQuantity?: number | null;
  }
) {
  await initMealieAuth();
  await patchRecipe(slug, patch);
  revalidatePath(`/recipes/${slug}`);
}

// ---------- Instructions ----------

export async function addInstructionAction(slug: string, text: string) {
  await initMealieAuth();
  const trimmed = text.trim();
  if (!trimmed) return;
  const recipe = await getRecipe(slug);
  const next = [
    ...(recipe.recipeInstructions || []),
    { text: trimmed, title: "" },
  ];
  await updateRecipeInstructions(slug, next);
  revalidatePath(`/recipes/${slug}`);
}

export async function updateInstructionAction(
  slug: string,
  instructionId: string,
  text: string
) {
  await initMealieAuth();
  const recipe = await getRecipe(slug);
  const next = (recipe.recipeInstructions || []).map((step) =>
    step.id === instructionId ? { ...step, text } : step
  );
  await updateRecipeInstructions(slug, next);
  revalidatePath(`/recipes/${slug}`);
}

export async function deleteInstructionAction(
  slug: string,
  instructionId: string
) {
  await initMealieAuth();
  const recipe = await getRecipe(slug);
  const next = (recipe.recipeInstructions || []).filter(
    (step) => step.id !== instructionId
  );
  await updateRecipeInstructions(slug, next);
  revalidatePath(`/recipes/${slug}`);
}

export async function createRecipeAction(data: {
  name: string;
  description: string;
  ingredients: string;
  instructions: string;
  prepTime: string;
  cookTime: string;
  totalTime: string;
  recipeYield: string;
  sourceBook: string;
  sourcePage: string;
}) {
  await initMealieAuth();
  const recipeIngredient = data.ingredients
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((note) => ({ note }));

  const recipeInstructions = data.instructions
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((text) => ({ text }));

  // Build description with book source if provided
  let description = data.description || "";
  if (data.sourceBook) {
    const bookRef = data.sourcePage
      ? `${data.sourceBook}, p.${data.sourcePage}`
      : data.sourceBook;
    description = description
      ? `${description}\n\nSource: ${bookRef}`
      : `Source: ${bookRef}`;
  }

  const slug = await createRecipe({
    name: data.name,
    description: description || undefined,
    recipeIngredient: recipeIngredient.length ? recipeIngredient : undefined,
    recipeInstructions: recipeInstructions.length
      ? recipeInstructions
      : undefined,
    prepTime: data.prepTime || undefined,
    cookTime: data.cookTime || undefined,
    totalTime: data.totalTime || undefined,
    recipeYield: data.recipeYield || undefined,
  });

  revalidatePath("/recipes");
  redirect(`/recipes/${slug}`);
}
