import Link from "next/link";
import { notFound } from "next/navigation";
import { css } from "styled-system/css";
import { getShoppingList } from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { ShoppingItem } from "@/components/shopping-item";
import { AddShoppingItem } from "@/components/add-shopping-item";
import { ClearCheckedButton } from "@/components/clear-checked-button";
import { CategoryIcon } from "@/components/category-icon";
import {
  ShoppingEditingProvider,
  ShoppingEditToggle,
} from "@/components/shopping-editing";
import { enrichItems, mergeItems, groupByCategory } from "@/lib/shopping-list";
import { getLinksForList } from "@/lib/shopping-link-meta";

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

  // For items where Mealie's recipeReferences is empty, fall back to our
  // own (foodNameLower → recipeId) link table. We snapshot links at
  // add-time + via a heuristic backfill, so this catches items Mealie
  // forgot due to manual edits or its consolidate function.
  const linksMap = await getLinksForList(id);
  const augmented = enriched.map((item) => {
    if (item.recipeReferences && item.recipeReferences.length > 0) return item;
    const foodName = item.food?.name?.trim().toLowerCase();
    if (!foodName) return item;
    const link = linksMap.get(foodName);
    if (!link) return item;
    return {
      ...item,
      recipeReferences: [
        {
          recipeId: link.recipeId,
          recipeQuantity: link.recipeScale ?? 1,
          recipeScale: link.recipeScale ?? 1,
          recipeNote: "",
        },
      ],
    };
  });

  // Merge duplicates, then group by category
  const merged = mergeItems(augmented, recipeLookup);
  const grouped = groupByCategory(merged);

  return (
    <ShoppingEditingProvider>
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

      <div
        className={css({
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          mb: "6px",
          flexWrap: "wrap",
        })}
      >
        <h1
          className={css({
            fontSize: "28px",
            sm: { fontSize: "32px" },
            fontWeight: "700",
            letterSpacing: "-0.02em",
            color: "neutral.900",
          })}
        >
          {list.name}
        </h1>
        <ShoppingEditToggle />
      </div>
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
      {grouped.map(({ label, items }) => (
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
            <CategoryIcon category={label} size={16} />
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
    </ShoppingEditingProvider>
  );
}
