import "server-only";

import { internationalBenchmark, type WeeklyFigure } from "@/lib/data/hero-fuel-snapshot";
import type { FuelType } from "@/lib/types";

/**
 * Live read of the US EIA "Weekly Retail Gasoline and Diesel Prices" table
 * (national average, $/US gallon, including taxes). The page lists the six
 * most recent weeks oldest-first; we take the last two columns. Cached and
 * re-checked every few hours, so a new week appears without a redeploy.
 * On any failure or implausible value it falls back to the last verified
 * figures in hero-fuel-snapshot.ts.
 */
const EIA_URL = "https://www.eia.gov/dnav/pet/pet_pri_gnd_dcus_nus_w.htm";
const REVALIDATE_SECONDS = 60 * 60 * 3;
const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; FuelCrisisEngland/1.0; +https://www.fuelcrisisengland.co.uk)" };

const text = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function isoFromUs(mdy: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{2})$/.exec(mdy);
  return m ? `20${m[3]}-${m[1]}-${m[2]}` : null;
}

/** The six prices following a row label, e.g. "Regular 4.269 4.153 ... 3.505". */
function rowValues(flat: string, label: string): number[] | null {
  const idx = flat.indexOf(label);
  if (idx < 0) return null;
  const nums = [...flat.slice(idx + label.length, idx + label.length + 80).matchAll(/\d+\.\d{3}/g)].slice(0, 6).map((m) => Number(m[0]));
  return nums.length === 6 ? nums : null;
}

export function parseEia(html: string): Record<FuelType, WeeklyFigure> {
  const weeks = [...html.matchAll(/>(\d{2}\/\d{2}\/\d{2})</g)].map((m) => isoFromUs(m[1])).filter((d): d is string => !!d);
  const dates = weeks.slice(0, 6);
  const flat = text(html);
  const gas = rowValues(flat, "Regular");
  const diesel = rowValues(flat, "Diesel (On-Highway) - All Types");
  if (dates.length < 6 || !gas || !diesel) throw new Error("Unexpected EIA table layout");
  const build = (v: number[]): WeeklyFigure => {
    const [cur, prev] = [v[5], v[4]];
    if (!(cur > 1.5 && cur < 12) || !(prev > 1.5 && prev < 12) || Math.abs(cur - prev) / prev > 0.25) throw new Error("Implausible EIA price");
    const latest = dates[5];
    // EIA publishes on the Monday/Tuesday of the week the figure covers.
    const published = new Date(Date.parse(`${latest}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
    return {
      current: cur,
      previous: prev,
      dataPeriod: `Week of ${longDate(latest)}`,
      previousDataPeriod: `Week of ${longDate(dates[4])}`,
      lastUpdated: published,
    };
  };
  return { petrol: build(gas), diesel: build(diesel) };
}

/** Never throws: returns the last verified static figures if EIA can't be read. */
export async function getInternationalBenchmark(): Promise<Record<FuelType, WeeklyFigure>> {
  try {
    const res = await fetch(EIA_URL, { headers: HEADERS, next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) throw new Error(`EIA responded ${res.status}`);
    return parseEia(await res.text());
  } catch (error) {
    console.error("[eia] Live read failed, using last verified figures:", error);
    return internationalBenchmark;
  }
}
