/**
 * How old each dataset may be before the site calls it "Out of date".
 * Age is counted from the date the figure refers to, or was published.
 * No imports, so tests can load this file directly.
 */
export const MAX_AGE_DAYS = {
  pumpPrices: 10, // weekly, Mondays
  brent: 14, // weekly, week ending Friday, released the following Wednesday
  exchangeRate: 7, // every working day; allows for bank holidays
  usPumpPrices: 14, // weekly
  europe: 21, // weekly, with breaks over holidays
  cpi: 45, // monthly
  earnings: 45, // monthly
  dutyReceipts: 45, // monthly
  retailerMargins: 150, // CMA monitoring reports, a few a year
  minimumWage: 400, // yearly, from April
} as const;

export type SourceId = keyof typeof MAX_AGE_DAYS;

/** True when the date is missing, unreadable or older than the source allows. */
export function isOutOfDate(id: SourceId, date: string | null | undefined, today: string): boolean {
  const then = date ? Date.parse(date) : NaN;
  if (!Number.isFinite(then)) return true;
  return (Date.parse(today) - then) / 86_400_000 > MAX_AGE_DAYS[id];
}

export const todayIso = () => new Date().toISOString().slice(0, 10);
