import { fetchDesnzWeeklyRows } from "@/lib/data/desnz-weekly-prices";
import { ChartData } from "@/components/charts/ChartData";
import { formatDate } from "@/lib/utils";

const W = 320;
const H = 64;
const PAD = 4;

function path(values: number[], min: number, max: number): string {
  const span = max - min || 1;
  return values
    .map((v, i) => {
      const x = PAD + (i / (values.length - 1)) * (W - PAD * 2);
      const y = PAD + (1 - (v - min) / span) * (H - PAD * 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

function Line({ label, values, dates, first, last, colour }: { label: string; values: number[]; dates: string[]; first: string; last: string; colour: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const change = values[values.length - 1] - values[0];
  const words = `${label} over the last ${values.length} weeks: from ${values[0].toFixed(1)}p to ${values[values.length - 1].toFixed(1)}p, ${change === 0 ? "unchanged" : `${change < 0 ? "down" : "up"} ${Math.abs(change).toFixed(1)}p`}. Lowest ${min.toFixed(1)}p, highest ${max.toFixed(1)}p.`;
  return (
    <figure className="rounded border border-slate-200 bg-white p-4">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-charcoal-600">{label}, last {values.length} weeks</span>
        <span className="text-sm font-bold tabular-nums text-navy-900">
          {change < 0 ? "↓ −" : change > 0 ? "↑ +" : "→ "}
          {Math.abs(change).toFixed(1)}p
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={words} className="mt-2 h-16 w-full">
        <path d={path(values, min, max)} fill="none" stroke={colour} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="mt-1 flex justify-between text-xs text-charcoal-600">
        <span>{first}</span>
        <span>{last}</span>
      </div>
      <ChartData summary={words} caption={`${label} by week`} columns={["Week commencing", "Price (p/L)"]} rows={values.map((v, i) => [dates[i], v.toFixed(1)])} />
      <p className="mt-1 text-xs text-charcoal-600">
        Low {min.toFixed(1)}p · High {max.toFixed(1)}p
      </p>
    </figure>
  );
}

/** The last 12 published weekly UK averages, read from the same GOV.UK file as the price cards. Renders nothing if it can't be read. */
export async function RecentTrend() {
  let rows;
  try {
    rows = (await fetchDesnzWeeklyRows()).slice(-12);
  } catch {
    return null;
  }
  if (rows.length < 4) return null;
  const first = formatDate(rows[0].date);
  const last = formatDate(rows[rows.length - 1].date);
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <Line label="Petrol" values={rows.map((r) => r.petrol)} dates={rows.map((r) => formatDate(r.date))} first={first} last={last} colour="#0f766e" />
      <Line label="Diesel" values={rows.map((r) => r.diesel)} dates={rows.map((r) => formatDate(r.date))} first={first} last={last} colour="#1e3a5f" />
    </div>
  );
}
