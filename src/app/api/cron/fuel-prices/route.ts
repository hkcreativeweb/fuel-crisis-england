import { NextResponse } from "next/server";
import { refreshFuelPrices } from "@/lib/data/desnz-weekly-prices";
import { refreshNews } from "@/lib/server/news-feeds";
import { refreshEuropeData } from "@/lib/data/europe-live";
import { sendFreshnessAlert } from "@/lib/server/freshness-report";

/** Daily Vercel Cron: validates and stores the latest GOV.UK fuel prices (plus history) and the latest news articles as last-good copies. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ ok: false, error: "CRON_SECRET not configured" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const [fuel, news, europe] = await Promise.all([refreshFuelPrices(), refreshNews(), refreshEuropeData()]);
  // After the refreshes, so the check sees what they stored.
  const alerts = await sendFreshnessAlert();
  return NextResponse.json({ ok: fuel.ok && news.ok && europe.ok && alerts.ok, fuel, news, europe, alerts }, { status: fuel.ok || news.ok || europe.ok ? 200 : 502 });
}
