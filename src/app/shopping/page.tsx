import Link from "next/link";
import { css } from "styled-system/css";
import { getShoppingLists } from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { CreateListButton } from "@/components/create-list-form";

export default async function ShoppingListsPage() {
  await initMealieAuth();
  const { items: lists } = await getShoppingLists();

  return (
    <main
      className={css({
        maxW: "900px",
        mx: "auto",
        px: "24px",
        py: "36px",
        sm: { px: "40px", py: "48px" },
      })}
    >
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: "28px",
          flexWrap: "wrap",
          gap: "12px",
        })}
      >
        <div>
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
            Shopping Lists
          </h1>
          <p
            className={css({
              fontSize: "15px",
              color: "neutral.500",
            })}
          >
            {lists.length} {lists.length === 1 ? "list" : "lists"}
          </p>
        </div>
        <CreateListButton />
      </div>

      <div
        className={css({
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        })}
      >
        {lists.map((list) => (
          <Link
            key={list.id}
            href={`/shopping/${list.id}`}
            className={css({
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: "20px",
              py: "16px",
              bg: "white",
              borderRadius: "12px",
              shadow:
                "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
              _hover: {
                shadow:
                  "0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)",
                transform: "translateY(-1px)",
              },
              transition: "all 0.2s ease",
            })}
          >
            <div>
              <div
                className={css({
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "neutral.900",
                })}
              >
                {list.name}
              </div>
              <div
                className={css({
                  fontSize: "13px",
                  color: "neutral.400",
                  mt: "2px",
                })}
              >
                Updated{" "}
                {new Date(list.updatedAt).toLocaleDateString("en-GB", {
                  month: "short",
                  day: "numeric",
                })}
              </div>
            </div>
            <div
              className={css({
                fontSize: "20px",
                color: "neutral.300",
              })}
            >
              &rsaquo;
            </div>
          </Link>
        ))}

        {lists.length === 0 && (
          <p
            className={css({
              fontSize: "15px",
              color: "neutral.400",
              fontStyle: "italic",
              textAlign: "center",
              py: "40px",
            })}
          >
            No shopping lists yet.
          </p>
        )}
      </div>
    </main>
  );
}
