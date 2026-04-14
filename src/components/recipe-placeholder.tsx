import { css } from "styled-system/css";

const WARM_PALETTES = [
  "linear-gradient(135deg, #c4a08a 0%, #a87e68 100%)",
  "linear-gradient(135deg, #d4a574 0%, #b8845a 100%)",
  "linear-gradient(135deg, #c49a7c 0%, #9e7660 100%)",
  "linear-gradient(135deg, #b89880 0%, #967860 100%)",
  "linear-gradient(135deg, #d4b896 0%, #b8946e 100%)",
  "linear-gradient(135deg, #c8a890 0%, #a88470 100%)",
  "linear-gradient(135deg, #bca090 0%, #9a7e6e 100%)",
  "linear-gradient(135deg, #cab494 0%, #a89070 100%)",
];

function hashIndex(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % WARM_PALETTES.length;
}

export function RecipePlaceholder({ name }: { name: string }) {
  const bg = WARM_PALETTES[hashIndex(name)];
  const initial = name.charAt(0).toUpperCase();

  return (
    <div
      className={css({
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      })}
      style={{ background: bg }}
    >
      <span
        className={css({
          fontSize: "280px",
          fontWeight: "300",
          color: "rgba(255,255,255,0.08)",
          lineHeight: 1,
          letterSpacing: "-0.05em",
          userSelect: "none",
        })}
      >
        {initial}
      </span>
    </div>
  );
}
