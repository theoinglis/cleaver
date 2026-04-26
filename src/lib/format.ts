export function formatDuration(iso: string | null): string | null {
  if (!iso) return null;

  const mins = isoToMinutes(iso);
  if (mins == null) return iso; // unparseable plain text — show as-is
  if (mins === 0) return null;

  return formatHM(mins);
}

/**
 * Parse Mealie's ISO 8601 duration ("PT1H30M") to a minute count. Returns
 * null when the string isn't ISO (e.g. legacy free text like "30 minutes")
 * so callers can decide what to do.
 */
export function isoToMinutes(iso: string | null): number | null {
  if (!iso) return 0;
  if (!iso.startsWith("PT") && !iso.startsWith("P")) return null;
  const m = iso.match(/PT?(?:(\d+)H)?(?:(\d+)M)?/);
  if (!m) return null;
  return parseInt(m[1] || "0") * 60 + parseInt(m[2] || "0");
}

export function minutesToIso(mins: number): string | null {
  if (mins <= 0) return null;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `PT${h}H${m}M`;
  if (h) return `PT${h}H`;
  return `PT${m}M`;
}

/** "1:30" or "30" or "1h 30m" -> minute count */
export function parseHM(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  if (trimmed.includes(":")) {
    const [h, m] = trimmed.split(":");
    return (parseInt(h || "0") || 0) * 60 + (parseInt(m || "0") || 0);
  }
  // Allow shorthand like "1h 30m" or "90m"
  const hMatch = trimmed.match(/(\d+)\s*h/i);
  const mMatch = trimmed.match(/(\d+)\s*m/i);
  if (hMatch || mMatch) {
    return (
      (hMatch ? parseInt(hMatch[1]) : 0) * 60 + (mMatch ? parseInt(mMatch[1]) : 0)
    );
  }
  // Bare number = minutes
  return parseInt(trimmed) || 0;
}

/** Always renders as h:mm (e.g. "0:30", "1:30", "2:00"). */
export function formatHM(mins: number): string {
  if (mins <= 0) return "0:00";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}
