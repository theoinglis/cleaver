import Link from "next/link";
import { css } from "styled-system/css";
import { getCookbooks } from "@/lib/mealie";

export default async function CookbooksPage() {
  const { items: cookbooks } = await getCookbooks();

  return (
    <main
      className={css({
        maxW: "1200px",
        mx: "auto",
        px: "24px",
        py: "36px",
        sm: { px: "40px", py: "48px" },
      })}
    >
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
        Cookbooks
      </h1>
      <p
        className={css({
          fontSize: "15px",
          color: "neutral.500",
          mb: "28px",
        })}
      >
        {cookbooks.length} {cookbooks.length === 1 ? "cookbook" : "cookbooks"}
      </p>

      <div
        className={css({
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "16px",
          sm: { gridTemplateColumns: "repeat(2, 1fr)" },
          lg: { gridTemplateColumns: "repeat(3, 1fr)" },
        })}
      >
        {cookbooks.map((cookbook) => (
          <Link
            key={cookbook.id}
            href={`/cookbooks/${cookbook.id}`}
            className={css({
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              px: "24px",
              py: "20px",
              bg: "white",
              borderRadius: "16px",
              shadow:
                "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
              _hover: {
                shadow:
                  "0 10px 25px rgba(0,0,0,0.1), 0 4px 10px rgba(0,0,0,0.06)",
                transform: "translateY(-2px)",
              },
              transition: "all 0.25s ease",
            })}
          >
            <div
              className={css({
                w: "40px",
                h: "40px",
                borderRadius: "10px",
                bg: "brand.50",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "brand.500",
                mb: "4px",
              })}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </div>
            <div
              className={css({
                fontSize: "18px",
                fontWeight: "600",
                color: "neutral.900",
              })}
            >
              {cookbook.name}
            </div>
            {cookbook.description && (
              <div
                className={css({
                  fontSize: "14px",
                  color: "neutral.500",
                  lineClamp: 2,
                })}
              >
                {cookbook.description}
              </div>
            )}
          </Link>
        ))}
      </div>

      {cookbooks.length === 0 && (
        <p
          className={css({
            fontSize: "15px",
            color: "neutral.400",
            fontStyle: "italic",
            textAlign: "center",
            py: "40px",
          })}
        >
          No cookbooks yet.
        </p>
      )}
    </main>
  );
}
