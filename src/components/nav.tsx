import Link from "next/link";
import { css } from "styled-system/css";

const linkStyle = css({
  fontSize: "13px",
  fontWeight: "500",
  color: "neutral.500",
  _hover: { color: "neutral.900" },
  transition: "color 0.15s ease",
  sm: { fontSize: "14px" },
});

export function Nav() {
  return (
    <nav
      className={css({
        position: "sticky",
        top: 0,
        zIndex: 50,
        bg: "rgba(255,255,255,0.85)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid",
        borderColor: "neutral.200",
      })}
    >
      <div
        className={css({
          maxW: "1200px",
          mx: "auto",
          px: "16px",
          py: "14px",
          display: "flex",
          alignItems: "center",
          gap: "20px",
          sm: { px: "24px", gap: "32px" },
        })}
      >
        <Link
          href="/recipes"
          className={css({
            fontSize: "18px",
            fontWeight: "700",
            letterSpacing: "-0.02em",
            color: "neutral.900",
            mr: "auto",
            sm: { fontSize: "20px" },
          })}
        >
          Mealie
        </Link>
        <Link href="/recipes" className={linkStyle}>
          Recipes
        </Link>
        <Link href="/planner" className={linkStyle}>
          Planner
        </Link>
        <Link href="/shopping" className={linkStyle}>
          Shopping
        </Link>
      </div>
    </nav>
  );
}
