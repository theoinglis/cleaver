/**
 * A circular gauge icon that fills clockwise from 12 o'clock.
 *
 * Used on planner meal-type sections to suggest how much of the day is left:
 *  - Breakfast: 3/4 of the day ahead (gauge at 0.75)
 *  - Lunch:     half the day ahead  (gauge at 0.5)
 *  - Dinner:    quarter of day ahead (gauge at 0.25)
 */
export function SunGauge({
  fraction,
  size = 16,
  color = "currentColor",
}: {
  fraction: number;
  size?: number;
  color?: string;
}) {
  const r = 8;
  const cx = 10;
  const cy = 10;
  const clamped = Math.max(0, Math.min(1, fraction));

  // Build a pie-slice path from top (12 o'clock), clockwise, for `clamped` of the circle.
  let slice = "";
  if (clamped >= 0.999) {
    // Full circle — render as two half arcs
    slice = `M ${cx} ${cy - r} a ${r} ${r} 0 1 1 0 ${2 * r} a ${r} ${r} 0 1 1 0 -${2 * r} Z`;
  } else if (clamped > 0) {
    const angle = clamped * 2 * Math.PI;
    const endX = cx + r * Math.sin(angle);
    const endY = cy - r * Math.cos(angle);
    const largeArc = clamped > 0.5 ? 1 : 0;
    slice = `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${endX.toFixed(3)} ${endY.toFixed(3)} Z`;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        opacity="0.35"
      />
      {slice && <path d={slice} fill={color} />}
    </svg>
  );
}
