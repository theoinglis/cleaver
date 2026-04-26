import {
  Apple,
  Beef,
  Carrot,
  Cherry,
  Coffee,
  Croissant,
  Drumstick,
  Egg,
  Fish,
  Flame,
  LeafyGreen,
  Milk,
  Package,
  Sandwich,
  ShoppingBasket,
  Snowflake,
  Sprout,
  Wheat,
  type LucideIcon,
} from "lucide-react";

/**
 * Category glyph picker. Maps the canonical labels emitted by
 * `groupByCategory` (after LABEL_ALIASES collapses Mealie label variants)
 * to Lucide icons. Falls back to a shopping basket so we never render an
 * empty space next to a heading.
 */

const ICONS: Record<string, LucideIcon> = {
  "Vegetables & Greens": Carrot,
  Fruit: Apple,
  Herbs: Sprout,
  Spices: Flame,
  Meat: Drumstick,
  Fish: Fish,
  Dairy: Milk,
  Eggs: Egg,
  Bakery: Croissant,
  Pantry: Wheat,
  Frozen: Snowflake,
  Drinks: Coffee,
  "Dips & Spreads": Sandwich,
  // Less-common / future labels — kept in the same picker so adding them
  // to LABEL_ALIASES "just works".
  Berries: Cherry,
  Snacks: Cherry,
  Condiments: LeafyGreen,
  Other: ShoppingBasket,
};

const FALLBACK = Package;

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
  const Icon = ICONS[category] ?? FALLBACK;
  return (
    <Icon
      width={size}
      height={size}
      color={color}
      strokeWidth={1.75}
      className={className}
      aria-hidden
    />
  );
}
