import { dutyFactOn } from "@/lib/data/policy-facts";
import "server-only";

import { inflateRawSync } from "node:zlib";
import { redis } from "@/lib/server/redis";
import { fetchDesnzWeeklyRows } from "@/lib/data/desnz-weekly-prices";
import {
  europeFuelPrices as fallbackPrices,
  europeFuelPriceSource as fallbackSource,
  ukFuelPriceSourceNote as fallbackFxNote,
  eu27AveragePetrolEUR as fallbackAvgPetrol,
  eu27AverageDieselEUR as fallbackAvgDiesel,
  type CountryFuelPrice,
  type FuelTaxBreakdown,
} from "@/lib/data/europe-fuel-prices";

/**
 * Automatic Europe comparison. Every week the European Commission publishes
 * its Weekly Oil Bulletin price history as a spreadsheet. The cron downloads
 * the current file (found from the Commission's page, never a hard-coded
 * link), reads the latest week for every member state, adds the UK from the
 * same-week GOV.UK figures converted at the Bank of England spot rate,
 * validates the lot, and stores it as the "last good" copy. Pages read that
 * copy and fall back to the manually verified figures in
 * europe-fuel-prices.ts if nothing is stored, so a failure never blanks or
 * corrupts the page.
 */

const BULLETIN_PAGE = "https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en";
const BOE_URL = "https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp";
const KEY = "fce:europe:latest";

export type EuropeData = {
  prices: CountryFuelPrice[];
  source: { name: string; url: string; dataDate: string; publishedDate: string };
  fxSource: string;
  avgPetrolEUR: number;
  avgDieselEUR: number;
  /** True when this came from the automatic weekly refresh rather than the manual fallback. */
  automatic: boolean;
};

/** The manually verified figures, used until the first automatic refresh succeeds or if storage is unavailable. */
const fallback: EuropeData = {
  prices: fallbackPrices,
  source: { ...fallbackSource },
  fxSource: fallbackFxNote.fxSource,
  avgPetrolEUR: fallbackAvgPetrol,
  avgDieselEUR: fallbackAvgDiesel,
  automatic: false,
};

export async function getEuropeData(): Promise<EuropeData> {
  const raw = await redis<string>(["GET", KEY]);
  if (!raw) return fallback;
  try {
    const data = JSON.parse(raw) as EuropeData;
    return validate(data) ? data : fallback;
  } catch {
    return fallback;
  }
}

function inRange(b: FuelTaxBreakdown): boolean {
  return [b.totalEUR, b.beforeTaxEUR].every((n) => Number.isFinite(n) && n > 0.5 && n < 4) && b.vatPercent >= 0 && b.vatPercent <= 30 && b.dutyOtherEUR > -0.05;
}

function validate(d: EuropeData): boolean {
  return (
    Array.isArray(d.prices) &&
    d.prices.length === fallbackPrices.length &&
    d.prices.filter((c) => c.isUK).length === 1 &&
    d.prices.every((c) => inRange(c.petrol) && inRange(c.diesel)) &&
    d.avgPetrolEUR > 0.8 &&
    d.avgPetrolEUR < 3.5 &&
    d.avgDieselEUR > 0.8 &&
    d.avgDieselEUR < 3.5
  );
}

// ── Minimal .xlsx reader (zip + XML), no dependencies ─────────────────────────

function unzip(buf: Buffer): Map<string, Buffer> {
  const files = new Map<string, Buffer>();
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70_000); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Not a zip file");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Bad zip directory");
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOffset = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (!/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(name)) continue;
    const dataStart = localOffset + 30 + buf.readUInt16LE(localOffset + 26) + buf.readUInt16LE(localOffset + 28);
    const comp = buf.subarray(dataStart, dataStart + compSize);
    files.set(name, method === 0 ? comp : inflateRawSync(comp));
  }
  return files;
}

type Row = Record<string, string>;
type Sheet = { header: Row; rows: Row[] };

const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

function readWorkbook(buf: Buffer): Record<string, Sheet> {
  const files = unzip(buf);
  const text = (n: string) => files.get(n)?.toString("utf8") ?? "";
  const strings = [...text("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    decode([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join(""))
  );
  const targets = new Map<string, string>();
  for (const m of text("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\b[^>]*>/g)) {
    const id = /Id="([^"]+)"/.exec(m[0])?.[1];
    const target = /Target="([^"]+)"/.exec(m[0])?.[1];
    if (id && target) targets.set(id, "xl/" + target.replace(/^\/?(xl\/)?/, ""));
  }
  const out: Record<string, Sheet> = {};
  for (const m of text("xl/workbook.xml").matchAll(/<sheet\b[^>]*>/g)) {
    const name = decode(/name="([^"]+)"/.exec(m[0])?.[1] ?? "");
    const target = targets.get(/r:id="([^"]+)"/.exec(m[0])?.[1] ?? "");
    const xml = target ? text(target) : "";
    if (!xml) continue;
    const rows: Row[] = [];
    for (const r of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const row: Row = {};
      for (const c of r[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const v = /<v>([\s\S]*?)<\/v>/.exec(c[3] ?? "");
        if (!v) continue;
        row[c[1]] = /t="s"/.test(c[2]) ? (strings[Number(v[1])] ?? "") : v[1];
      }
      rows.push(row);
    }
    out[name] = { header: rows[0] ?? {}, rows: rows.slice(1) };
  }
  return out;
}

const serialToIso = (serial: number) => new Date(Date.UTC(1899, 11, 30) + serial * 86_400_000).toISOString().slice(0, 10);
const r3 = (n: number) => Math.round(n * 1000) / 1000;

async function findHistoryUrl(): Promise<string> {
  const res = await fetch(BULLETIN_PAGE, { cache: "no-store" });
  if (!res.ok) throw new Error(`Oil Bulletin page responded ${res.status}`);
  const html = await res.text();
  const href = [...html.matchAll(/href="([^"]+)"/g)].map((m) => decode(m[1])).find((h) => /Prices_History[^"]*\.xlsx/i.test(h));
  if (!href) throw new Error("Oil Bulletin price history link not found");
  return new URL(href, "https://energy.ec.europa.eu").toString();
}

/** £1 in euros on `iso` (or the latest earlier working day), from the Bank of England. */
async function gbpToEur(iso: string): Promise<{ rate: number; date: string }> {
  const to = new Date(Date.parse(`${iso}T00:00:00Z`) + 3 * 86_400_000);
  const from = new Date(Date.parse(`${iso}T00:00:00Z`) - 7 * 86_400_000);
  const fmt = (d: Date) => `${String(d.getUTCDate()).padStart(2, "0")}/${d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" })}/${d.getUTCFullYear()}`;
  const url = `${BOE_URL}?csv.x=yes&Datefrom=${fmt(from)}&Dateto=${fmt(to)}&SeriesCodes=XUDLERS&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N`;
  const res = await fetch(url, { cache: "no-store", headers: { "User-Agent": "Mozilla/5.0 (compatible; FuelCrisisEngland/1.0)" } });
  if (!res.ok) throw new Error(`Bank of England responded ${res.status}`);
  const points = (await res.text())
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => {
      const [d, v] = l.split(",");
      const t = Date.parse(`${d} UTC`);
      return { t, date: Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : "", rate: Number(v) };
    })
    .filter((p) => p.date && p.date <= iso && p.rate > 0.5 && p.rate < 2)
    .sort((a, b) => a.date.localeCompare(b.date));
  const last = points[points.length - 1];
  if (!last) throw new Error("No Bank of England rate found");
  return { rate: last.rate, date: last.date };
}

export async function buildEuropeData(): Promise<EuropeData> {
  const fileRes = await fetch(await findHistoryUrl(), { cache: "no-store" });
  if (!fileRes.ok) throw new Error(`Oil Bulletin file responded ${fileRes.status}`);
  const book = readWorkbook(Buffer.from(await fileRes.arrayBuffer()));
  const withTax = book["Prices with taxes"];
  const noTax = book["Prices wo taxes"];
  const vatSheet = book["VAT"];
  if (!withTax || !noTax || !vatSheet) throw new Error("Unexpected Oil Bulletin workbook layout");

  const col = (s: Sheet) => Object.fromEntries(Object.entries(s.header).map(([c, h]) => [h, c]));
  const hw = col(withTax);
  const hn = col(noTax);

  // Newest week = the highest date serial in column A.
  const dated = (s: Sheet) => s.rows.filter((r) => /^\d{5}$/.test(r.A ?? ""));
  const latest = dated(withTax).reduce((a, b) => (Number(b.A) > Number(a.A) ? b : a));
  const serial = latest.A;
  const rowNoTax = dated(noTax).find((r) => r.A === serial);
  if (!rowNoTax) throw new Error("Price tables are out of step");
  const dataDate = serialToIso(Number(serial));

  // Latest VAT rate in force per country (rows list newest "Since" first; blank rates are skipped).
  const vat: Record<string, number> = {};
  let current = "";
  for (const r of vatSheet.rows) {
    if (r.A && /^[A-Z]{2}_$/.test(r.A)) current = r.A.slice(0, 2);
    if (current && r.B && Number(r.B) <= Number(serial) && r.C !== undefined && r.C !== "" && !Number.isNaN(Number(r.C)) && vat[current] === undefined) vat[current] = Number(r.C);
  }

  const breakdown = (code: string, fuel: "euro95" | "diesel"): FuelTaxBreakdown => {
    const total = Number(latest[hw[`${code}_price_with_tax_${fuel}`]]) / 1000;
    const before = Number(rowNoTax[hn[`${code}_price_wo_tax_${fuel}`]]) / 1000;
    const vp = vat[code];
    if (!(total > 0) || !(before > 0) || vp === undefined) throw new Error(`Missing ${code} ${fuel} data`);
    const vatEUR = total - total / (1 + vp / 100);
    return { totalEUR: r3(total), beforeTaxEUR: r3(before), vatEUR: r3(vatEUR), dutyOtherEUR: r3(total - before - vatEUR), vatPercent: vp };
  };

  // UK: same-week GOV.UK averages, converted at the Bank of England spot rate.
  const [fx, ukRows] = await Promise.all([gbpToEur(dataDate), fetchDesnzWeeklyRows(true)]);
  const ukRow = [...ukRows].reverse().find((r) => r.date <= dataDate);
  if (!ukRow || Date.parse(dataDate) - Date.parse(ukRow.date) > 8 * 86_400_000) throw new Error("No GOV.UK week matches the Oil Bulletin week");
  const ukDuty = (dutyFactOn(dataDate).value / 100) * fx.rate;
  const ukBreakdown = (pence: number): FuelTaxBreakdown => {
    const total = (pence / 100) * fx.rate;
    const vatEUR = total - total / 1.2;
    return { totalEUR: r3(total), beforeTaxEUR: r3(total - vatEUR - ukDuty), vatEUR: r3(vatEUR), dutyOtherEUR: r3(ukDuty), vatPercent: 20 };
  };

  const prices: CountryFuelPrice[] = fallbackPrices.map((c) =>
    c.isUK
      ? { ...c, petrol: ukBreakdown(ukRow.petrol), diesel: ukBreakdown(ukRow.diesel) }
      : { ...c, petrol: breakdown(c.code, "euro95"), diesel: breakdown(c.code, "diesel") }
  );
  const euPetrol = Number(latest[hw["EU_price_with_tax_euro95"]]) / 1000;
  const euDiesel = Number(latest[hw["EU_price_with_tax_diesel"]]) / 1000;

  const data: EuropeData = {
    prices,
    source: { ...fallbackSource, dataDate, publishedDate: new Date().toISOString().slice(0, 10) },
    fxSource: `Bank of England GBP/EUR spot rate, ${new Date(`${fx.date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })} (£1 = €${fx.rate})`,
    avgPetrolEUR: r3(euPetrol),
    avgDieselEUR: r3(euDiesel),
    automatic: true,
  };
  if (!validate(data)) throw new Error("Europe data failed validation");
  return data;
}

/** Weekly refresh (called by the daily cron). Never overwrites a newer stored week with an older or invalid one. */
export async function refreshEuropeData(): Promise<{ ok: boolean; reason?: string; dataDate?: string; updated?: boolean }> {
  try {
    const next = await buildEuropeData();
    const stored = await redis<string>(["GET", KEY]);
    if (stored) {
      try {
        const prev = JSON.parse(stored) as EuropeData;
        if (prev.source.dataDate > next.source.dataDate) return { ok: true, dataDate: prev.source.dataDate, updated: false };
        if (prev.source.dataDate === next.source.dataDate && prev.fxSource === next.fxSource) return { ok: true, dataDate: prev.source.dataDate, updated: false };
      } catch {
        /* replace an unreadable stored value */
      }
    }
    if ((await redis(["SET", KEY, JSON.stringify(next)])) === null) return { ok: false, reason: "storage unavailable" };
    return { ok: true, dataDate: next.source.dataDate, updated: true };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : "refresh failed" };
  }
}
