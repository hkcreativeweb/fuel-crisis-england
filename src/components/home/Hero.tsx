import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { PhotoCredit } from "@/components/ui/PhotoCredit";
import { OutOfDate } from "@/components/ui/OutOfDate";
import { CountUp } from "@/components/ui/CountUp";
import { getLatestUkWeeklyAverage } from "@/lib/data/desnz-weekly-prices";
import { ukWeeklyAverageSource } from "@/lib/data/hero-fuel-snapshot";
import { imageCredits } from "@/lib/data/image-credits";

const photo = imageCredits["forecourt-wentworth"];

function change(current: number, previous: number | null): string {
  if (previous === null) return "no previous week to compare";
  const d = current - previous;
  if (Math.abs(d) < 0.05) return "unchanged on the previous week";
  return `${d > 0 ? "up" : "down"} ${Math.abs(d).toFixed(1)}p on the previous week`;
}

/** Photographic hero with one job: this week's prices, their direction and the way to what makes them up. */
export async function Hero() {
  const { figures } = await getLatestUkWeeklyAverage();
  const rows = [
    { label: "Petrol", figure: figures.petrol },
    { label: "Diesel", figure: figures.diesel },
  ];

  return (
    <section id="latest-prices" className="relative isolate overflow-hidden bg-navy-950 text-white">
      <SafeImage src={photo.src} alt="" fill priority sizes="100vw" className="-z-10 object-cover object-[70%_60%] opacity-80" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/80 to-navy-950/20" aria-hidden="true" />

      <Container className="py-8 sm:py-14">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-petrol-300">FCE: Fuel Crisis England</p>
          <h1 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">UK petrol and diesel prices this week</h1>
          <div className="mt-5 grid grid-cols-2 gap-4 rounded-lg border border-white/15 bg-navy-950/70 p-4 backdrop-blur sm:p-6">
            {rows.map(({ label, figure }) => (
              <div key={label}>
                <p className="text-sm font-semibold text-slate-200">{label}</p>
                <p className="mt-1 text-4xl font-extrabold tabular-nums sm:text-5xl">
                  <CountUp value={figure.current} decimals={1} />
                  <span className="ml-1 text-base font-bold text-slate-300">p/L</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{change(figure.current, figure.previous)}</p>
              </div>
            ))}
            <p className="col-span-2 text-xs leading-relaxed text-slate-300">
              {figures.petrol.dataPeriod}.{" "}
              <a href={ukWeeklyAverageSource.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline underline-offset-2">
                GOV.UK / DESNZ<span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              national averages, not the price at any one station. <OutOfDate source="pumpPrices" date={figures.petrol.lastUpdated} />
            </p>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="#makeup" size="lg" className="min-h-12">
              What makes up this price?
            </LinkButton>
            <LinkButton href="/latest-fuel-prices" variant="outline-light" size="lg" className="min-h-12">
              All price data
            </LinkButton>
          </div>
        </div>
      </Container>
      <Container className="pb-4">
        <PhotoCredit credit={photo} />
      </Container>
    </section>
  );
}
