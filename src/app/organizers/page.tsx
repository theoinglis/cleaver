import { css } from "styled-system/css";
import { getCategories, getTags } from "@/lib/mealie";
import { initMealieAuth } from "@/lib/mealie-auth";
import { OrganizerList } from "@/components/organizer-list";

export default async function OrganizersPage() {
  await initMealieAuth();
  const [{ items: categories }, { items: tags }] = await Promise.all([
    getCategories(),
    getTags(),
  ]);

  return (
    <main
      className={css({
        maxW: "800px",
        mx: "auto",
        px: "24px",
        py: "32px",
        sm: { px: "48px", py: "40px" },
      })}
    >
      <h1
        className={css({
          fontSize: "28px",
          fontWeight: "700",
          color: "neutral.900",
          letterSpacing: "-0.02em",
          mb: "8px",
        })}
      >
        Categories & Tags
      </h1>
      <p
        className={css({
          fontSize: "15px",
          color: "neutral.500",
          mb: "32px",
        })}
      >
        Manage the categories and tags used to organise your recipes.
      </p>

      <div
        className={css({
          display: "grid",
          gap: "40px",
          md: { gridTemplateColumns: "1fr 1fr", gap: "48px" },
        })}
      >
        <OrganizerList type="category" items={categories} />
        <OrganizerList type="tag" items={tags} />
      </div>
    </main>
  );
}
