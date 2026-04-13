import { css } from "styled-system/css";

export function StarRating({
  rating,
  size = 14,
}: {
  rating: number | null;
  size?: number;
}) {
  // Mealie ratings are 0-5
  const safeRating = rating && rating > 0 ? rating : 0;
  const hasRating = safeRating > 0;
  const fullStars = Math.floor(safeRating);
  const hasHalf = safeRating - fullStars >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  return (
    <span
      className={css({
        display: "inline-flex",
        alignItems: "center",
        gap: "1px",
      })}
      title={hasRating ? `${rating} out of 5` : "Not rated"}
    >
      {Array.from({ length: fullStars }, (_, i) => (
        <Star key={`full-${i}`} size={size} type="full" />
      ))}
      {hasHalf && <StarHalf key="half" size={size} />}
      {Array.from({ length: emptyStars }, (_, i) => (
        <Star
          key={`empty-${i}`}
          size={size}
          type={hasRating ? "empty-rated" : "empty-unrated"}
        />
      ))}
    </span>
  );
}

function Star({
  size,
  type,
}: {
  size: number;
  type: "full" | "empty-rated" | "empty-unrated";
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={type === "full" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={css({
        color: type === "empty-unrated" ? "neutral.300" : "amber.400",
      })}
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function StarHalf({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <clipPath id="half-clip">
          <rect x="0" y="0" width="12" height="24" />
        </clipPath>
      </defs>
      <polygon
        points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
        fill="none"
        stroke="#fbbf24"
      />
      <polygon
        points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
        fill="#fbbf24"
        stroke="none"
        clipPath="url(#half-clip)"
      />
    </svg>
  );
}
