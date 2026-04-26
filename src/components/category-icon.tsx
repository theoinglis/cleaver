/**
 * Small (16px-default) line-art icons for each shopping list category.
 * Picks an icon based on the canonical category label from
 * `src/lib/shopping-list.ts` (after LABEL_ALIASES collapses Mealie label
 * variants down to a small set). Falls back to a generic basket icon for
 * unknown labels so we never render a blank space next to a heading.
 */

const ICONS: Record<string, React.ReactNode> = {
  "Vegetables & Greens": (
    <>
      <path d="M2 22h20" />
      <path d="M5 22V12c0-3.5 2.5-6 7-6s7 2.5 7 6v10" />
      <path d="M9 22V14" />
      <path d="M15 22V14" />
      <path d="M12 6V2" />
    </>
  ),
  Fruit: (
    <>
      <path d="M17.6 4.4A6 6 0 0 0 12 2a6 6 0 0 0-5.6 2.4C4 7 3 10 4 14s4 7 8 7 7-3 8-7-1-7-2.4-9.6Z" />
      <path d="M12 6V2" />
      <path d="M12 2c1.5 0 3 1 3 3" />
    </>
  ),
  Herbs: (
    <>
      <path d="M12 22V8" />
      <path d="M12 8c-3 0-6-2-6-6 3 0 6 2 6 6Z" />
      <path d="M12 12c3 0 6-2 6-6-3 0-6 2-6 6Z" />
      <path d="M12 16c-3 0-6-2-6-6 3 0 6 2 6 6Z" />
    </>
  ),
  Spices: (
    <>
      <path d="M12 2v4" />
      <path d="M12 6c-4 0-7 4-7 9 0 4 3 7 7 7s7-3 7-7c0-5-3-9-7-9Z" />
      <path d="M9 12h0.01" />
      <path d="M15 12h0.01" />
      <path d="M12 16h0.01" />
    </>
  ),
  Meat: (
    <>
      <path d="M16.5 3.5a4 4 0 1 1 4 4l-1 1a3 3 0 0 1-4 0 3 3 0 0 1 0-4Z" />
      <path d="M14.5 6.5 3 18a3 3 0 0 0 4 4l11.5-11.5" />
      <path d="M5 16l3 3" />
    </>
  ),
  Fish: (
    <>
      <path d="M2 12c2-3 5-5 9-5s8 2 11 5c-3 3-7 5-11 5s-7-2-9-5Z" />
      <path d="M22 12l-3-3" />
      <path d="M22 12l-3 3" />
      <circle cx="16" cy="11" r="0.5" fill="currentColor" />
    </>
  ),
  Dairy: (
    <>
      <path d="M8 2h8v3l1 2v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7l1-2V2Z" />
      <path d="M8 7h8" />
    </>
  ),
  Eggs: (
    <>
      <path d="M12 2c-4 0-7 6-7 12a7 7 0 0 0 14 0c0-6-3-12-7-12Z" />
    </>
  ),
  Bakery: (
    <>
      <path d="M3 12c0-3 2-5 5-5h8c3 0 5 2 5 5v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
      <path d="M7 12v4" />
      <path d="M11 12v4" />
      <path d="M15 12v4" />
      <path d="M19 12v4" />
    </>
  ),
  Pantry: (
    <>
      <path d="M5 8h14v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" />
      <path d="M8 8V5a4 4 0 0 1 8 0v3" />
      <path d="M9 13h6" />
    </>
  ),
  Frozen: (
    <>
      <path d="M12 2v20" />
      <path d="M2 12h20" />
      <path d="M5 5l14 14" />
      <path d="M19 5L5 19" />
    </>
  ),
  Drinks: (
    <>
      <path d="M6 4h12l-1 16a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z" />
      <path d="M7 10h10" />
    </>
  ),
};

const FALLBACK = (
  <>
    <path d="M3 7h18l-1 4H4Z" />
    <path d="M5 11l1 9a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-9" />
    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
  </>
);

export function CategoryIcon({
  category,
  size = 16,
  color = "currentColor",
  className,
}: {
  category: string;
  size?: number;
  color?: string;
  className?: string;
}) {
  const icon = ICONS[category] ?? FALLBACK;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {icon}
    </svg>
  );
}
