import { fetchDesnzWeeklyRows, validateWeeklyRows } from "@/lib/data/desnz-weekly-prices";
import { summarise } from "@/lib/data/price-summary";
import { siteConfig } from "@/lib/site-config";
import { formatDate } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TankCompare } from "@/components/prices/TankCompare";
import { SharePrices } from "@/components/prices/SharePrices";

/** Renders nothing if the official figures can't be read, so no guessed price is ever shown or shared. */
export async function TankAndShare() {
  let rows;
  try {
    rows = await fetchDesnzWeeklyRows();
  } catch {
    return null;
  }
  if (validateWeeklyRows(rows)) return null;
  const summaries = [summarise(rows, "petrol")!, summarise(rows, "diesel")!];
  const [petrol, diesel] = summaries;
  const text = `UK average fuel prices, week commencing ${formatDate(petrol.date)}: petrol ${petrol.latest.toFixed(1)}p, diesel ${diesel.latest.toFixed(1)}p a litre.`;

  return (
    <section id="your-tank" className="scroll-mt-24 border-t border-slate-200 bg-slate-50 py-10 sm:py-14">
      <Container>
        <SectionHeading eyebrow="Your tank" title="What does a fill-up cost now?" />
        <div className="mt-6 max-w-2xl space-y-5">
          <TankCompare summaries={summaries} />
          <SharePrices text={text} url={siteConfig.url} />
        </div>
      </Container>
    </section>
  );
}
