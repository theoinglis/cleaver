export function formatDuration(iso: string | null): string | null {
  if (!iso) return null;

  // Handle plain text like "30 minutes"
  if (!iso.startsWith("PT") && !iso.startsWith("P")) return iso;

  const match = iso.match(/PT?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return iso;

  const hours = parseInt(match[1] || "0");
  const minutes = parseInt(match[2] || "0");

  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  if (minutes) return `${minutes}m`;
  return iso;
}
