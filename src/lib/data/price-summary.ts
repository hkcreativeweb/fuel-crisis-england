/** Compares the latest weekly average with a week, 12 weeks and a year earlier, and the past year's peak. No imports, so tests can load it. */
export type WeekRow = { date: string; petrol: number; diesel: number };
export type Comparison = { label: string; date: string; price: number; change: number };
export type FuelSummary = { fuel: "petrol" | "diesel"; latest: number; date: string; comparisons: Comparison[]; peak: { date: string; price: number; change: number } };

const DAY = 86_400_000;
const round = (n: number) => Math.round(n * 10) / 10;

/** `rows` are oldest first. A comparison is left out when no week lies within 10 days of the target date. */
export function summarise(rows: WeekRow[], fuel: "petrol" | "diesel"): FuelSummary | null {
  const last = rows[rows.length - 1];
  if (!last) return null;
  const end = Date.parse(last.date);
  const earlier = rows.slice(0, -1);
  const comparisons: Comparison[] = [];
  for (const [label, weeks] of [["A week earlier", 1], ["12 weeks earlier", 12], ["A year earlier", 52]] as const) {
    const target = end - weeks * 7 * DAY;
    const gap = (r: WeekRow) => Math.abs(Date.parse(r.date) - target);
    const row = earlier.reduce<WeekRow | null>((best, r) => (!best || gap(r) < gap(best) ? r : best), null);
    if (row && gap(row) <= 10 * DAY) comparisons.push({ label, date: row.date, price: row[fuel], change: round(last[fuel] - row[fuel]) });
  }
  const year = rows.filter((r) => end - Date.parse(r.date) <= 364 * DAY);
  const top = year.reduce((a, b) => (b[fuel] >= a[fuel] ? b : a));
  return { fuel, latest: last[fuel], date: last.date, comparisons, peak: { date: top.date, price: top[fuel], change: round(last[fuel] - top[fuel]) } };
}

export function describeChange(change: number): string {
  if (Math.abs(change) < 0.05) return "no change";
  return `${change > 0 ? "up" : "down"} ${Math.abs(change).toFixed(1)}p`;
}
