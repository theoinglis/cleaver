import Link from "next/link";
import { css } from "styled-system/css";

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
          px: "20px",
          py: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        })}
      >
        <Link
          href="/recipes"
          className={css({
            fontSize: "20px",
            fontWeight: "700",
            letterSpacing: "-0.02em",
            color: "neutral.900",
          })}
        >
          Mealie
        </Link>
      </div>
    </nav>
  );
}
