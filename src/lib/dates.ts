export function getWeekRange(offset = 0): {
  startDate: string;
  endDate: string;
  days: { date: string; label: string; dayName: string }[];
} {
  const now = new Date();
  const day = now.getDay();
  // Monday = start of week (getDay: 0=Sun, 1=Mon, ...)
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset + offset * 7);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push({
      date: formatDate(d),
      label: d.toLocaleDateString("en-GB", { month: "short", day: "numeric" }),
      dayName: d.toLocaleDateString("en-GB", { weekday: "short" }),
    });
  }

  return {
    startDate: days[0].date,
    endDate: days[6].date,
    days,
  };
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}
