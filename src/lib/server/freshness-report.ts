import "server-only";

import { getLatestUkWeeklyAverage } from "@/lib/data/desnz-weekly-prices";
import { getBrentWeekly, getGbpUsdDaily } from "@/lib/data/market-data";
import { getInternationalBenchmark } from "@/lib/data/eia-weekly-prices";
import { getEuropeData } from "@/lib/data/europe-live";
import { liveIndicators } from "@/lib/data/live-snapshot";
import { fuelDutyReceiptsPartYear } from "@/lib/data/hmrc-receipts";
import { cmaMarginSource } from "@/lib/data/cma-margins";
import { policyFacts } from "@/lib/data/policy-facts";
import { MAX_AGE_DAYS, isOutOfDate, todayIso, type SourceId } from "@/lib/data/freshness";
import { redis } from "@/lib/server/redis";
import { siteConfig } from "@/lib/site-config";

/** Every problem someone should act on: stale data and policy facts due for review. */
export async function findProblems(): Promise<string[]> {
  const today = todayIso();
  const [{ figures }, brent, fx, us, europe] = await Promise.all([
    getLatestUkWeeklyAverage(),
    getBrentWeekly(),
    getGbpUsdDaily(),
    getInternationalBenchmark(),
    getEuropeData(),
  ]);
  const manual = (id: string) => liveIndicators.find((i) => i.id === id)?.lastUpdated;
  const checks: [string, SourceId, string | null | undefined][] = [
    ["UK pump prices", "pumpPrices", figures.petrol.lastUpdated],
    ["Brent crude", "brent", brent.latest.date],
    ["Pound to dollar rate", "exchangeRate", fx.latest.date],
    ["US pump prices", "usPumpPrices", us.petrol.lastUpdated],
    ["Europe comparison", "europe", europe.source.dataDate],
    ["CPI inflation", "cpi", manual("inflation")],
    ["Average weekly earnings", "earnings", manual("earnings")],
    ["National Living Wage", "minimumWage", manual("minimum-wage")],
    ["Fuel Duty receipts", "dutyReceipts", fuelDutyReceiptsPartYear.asOf],
    ["CMA retailer margins", "retailerMargins", cmaMarginSource.publicationDate],
  ];
  const stale = checks
    .filter(([, id, date]) => isOutOfDate(id, date, today))
    .map(([label, id, date]) => `${label}: dated ${date ?? "unknown"}, limit ${MAX_AGE_DAYS[id]} days`);
  const review = policyFacts.filter((f) => f.reviewBy <= today).map((f) => `Policy fact "${f.id}" passed its review date (${f.reviewBy})`);
  return [...stale, ...review];
}

/**
 * Called by the daily cron. Emails the problem list to ALERT_EMAIL (or the
 * site's contact address). The same list is not sent again for seven days.
 */
export async function sendFreshnessAlert(): Promise<{ ok: boolean; problems: string[]; emailed: boolean; reason?: string }> {
  let problems: string[];
  try {
    problems = await findProblems();
  } catch (error) {
    return { ok: false, problems: [], emailed: false, reason: error instanceof Error ? error.message : "check failed" };
  }
  if (problems.length === 0) return { ok: true, problems, emailed: false };

  const apiKey = process.env.RESEND_API_KEY;
  const domain = process.env.RESEND_EMAIL_DOMAIN;
  if (!apiKey || !domain) return { ok: false, problems, emailed: false, reason: "email not configured" };

  // Compare by which items are affected, so a changing date doesn't send a new email every day.
  const key = "fce:alert:" + problems.map((p) => p.split(":")[0]).join("|");
  if (await redis(["GET", key])) return { ok: true, problems, emailed: false, reason: "already sent this week" };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `Fuel Crisis England <notifications@${domain}>`,
      to: [process.env.ALERT_EMAIL || siteConfig.contact.email],
      subject: `Site data needs attention (${problems.length})`,
      text: `These items on the website need checking:\n\n- ${problems.join("\n- ")}\n`,
    }),
  }).catch(() => null);
  if (!res?.ok) return { ok: false, problems, emailed: false, reason: "email failed" };
  await redis(["SET", key, "1", "EX", 7 * 24 * 60 * 60]);
  return { ok: true, problems, emailed: true };
}
