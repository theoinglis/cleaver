"use server";

import {
  createRecipe,
  createRecipeFromUrl,
  createRecipeFromImage,
  scrapeRecipeImage,
  updateRecipeRating,
  updateRecipeTags,
  updateRecipeCategories,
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
