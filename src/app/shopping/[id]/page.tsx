import Link from "next/link";
import { notFound } from "next/navigation";
import { css } from "styled-system/css";
import { getShoppingList } from "@/lib/mealie";
import { ShoppingItem } from "@/components/shopping-item";
import { ShoppingListItem } from "@/lib/types";

export default async function ShoppingListPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let list;
  try {
    list = await getShoppingList(id);
  } catch {
    notFound();
  }

  const unchecked = list.listItems.filter((item) => !item.checked);
  const checked = list.listItems.filter((item) => item.checked);

  // Group unchecked items by label
  const grouped = groupByLabel(unchecked);

  return (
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

      <h1
        className={css({
          fontSize: "28px",
          sm: { fontSize: "32px" },
          fontWeight: "700",
          letterSpacing: "-0.02em",
          color: "neutral.900",
          mb: "6px",
        })}
      >
        {list.name}
      </h1>
      <p
        className={css({
          fontSize: "15px",
          color: "neutral.500",
          mb: "28px",
        })}
      >
        {unchecked.length} remaining &middot; {checked.length} done
      </p>

      {/* Unchecked items grouped by label */}
      {grouped.map(({ label, items }) => (
        <div key={label} className={css({ mb: "24px" })}>
          {label !== "Other" && (
            <h2
              className={css({
                fontSize: "13px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "neutral.400",
                mb: "8px",
                mt: "8px",
              })}
            >
              {label}
            </h2>
          )}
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
                display={item.display || item.note}
                checked={item.checked}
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
          <h2
            className={css({
              fontSize: "13px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "neutral.300",
              mb: "8px",
            })}
          >
            Completed ({checked.length})
          </h2>
          <div
            className={css({
              bg: "white",
              borderRadius: "12px",
              px: "16px",
              shadow:
                "0 1px 3px rgba(0,0,0,0.04)",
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
  );
}

function groupByLabel(
  items: ShoppingListItem[]
): { label: string; items: ShoppingListItem[] }[] {
  const groups = new Map<string, ShoppingListItem[]>();

  for (const item of items) {
    const label = item.label?.name || "Other";
    const existing = groups.get(label) || [];
    existing.push(item);
    groups.set(label, existing);
  }

  // Sort: named labels first alphabetically, "Other" last
  const entries = Array.from(groups.entries());
  entries.sort(([a], [b]) => {
    if (a === "Other") return 1;
    if (b === "Other") return -1;
    return a.localeCompare(b);
  });

  return entries.map(([label, items]) => ({ label, items }));
}
