import { TankAndShare } from "@/components/prices/TankAndShare";
import type { Metadata } from "next";
import { LatestNewsPreview } from "@/components/news/LatestNewsPreview";
import { Hero } from "@/components/home/Hero";
import { CampaignMessage } from "@/components/home/CampaignMessage";
import { CalculatorSection } from "@/components/home/CalculatorSection";
import { DutyDates } from "@/components/home/DutyDates";
import { VisitCounter } from "@/components/home/VisitCounter";
import { PriceChangeSummary } from "@/components/prices/PriceChangeSummary";
import { PumpPriceBreakdownView } from "@/components/cost-of-living/PumpPriceBreakdownView";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getLatestUkWeeklyAverage } from "@/lib/data/desnz-weekly-prices";
import { getPumpPriceBreakdowns } from "@/lib/data/current-fuel-prices";
import { shareImage } from "@/lib/metadata";
import { PriceDataJsonLd } from "@/components/seo/PriceDataJsonLd";
import { siteConfig } from "@/lib/site-config";

const description =
  "See what's in the price of a litre of fuel in the UK: official prices, Fuel Duty, VAT and where your money goes, with every figure sourced.";

export const metadata: Metadata = {
  title: {
    absolute: `UK petrol and diesel prices this week | ${siteConfig.brandShort}`,
  },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "UK petrol and diesel prices this week",
    description,
    url: "/",
    siteName: siteConfig.fullBrand,
    locale: siteConfig.locale,
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "UK petrol and diesel prices this week",
    description,
    images: [shareImage],
  },
};

/**
 * One job: show what fuel costs, which way it is moving and what makes up the price. Then duty dates,
 * the calculator, the campaign and news. Longer explanations live on their own pages.
 */
export default async function HomePage() {
  const [{ figures }, breakdowns] = await Promise.all([getLatestUkWeeklyAverage(), getPumpPriceBreakdowns()]);
  const prices = { petrol: figures.petrol.current, diesel: figures.diesel.current, dataPeriod: figures.petrol.dataPeriod };

  return (
    <>
      <PriceDataJsonLd petrol={figures.petrol.current} diesel={figures.diesel.current} date={figures.petrol.lastUpdated} />
      <Hero />
      <section id="makeup" className="scroll-mt-24 bg-slate-50 py-10 sm:py-14">
        <Container>
          <SectionHeading eyebrow="Where your money goes" title="What makes up this price?" />
          <div className="mt-6 max-w-3xl">
            <PumpPriceBreakdownView petrolPumpPriceBreakdown={breakdowns.petrol} dieselPumpPriceBreakdown={breakdowns.diesel} />
          </div>
        </Container>
      </section>
      <section id="what-changed" className="scroll-mt-24 bg-white py-10 sm:py-14">
        <Container>
          <SectionHeading eyebrow="What changed" title="How prices have moved" />
          <div className="mt-6 max-w-4xl">
            <PriceChangeSummary />
          </div>
        </Container>
      </section>
      <TankAndShare />
      <DutyDates />
      <CalculatorSection prices={prices} />
      <CampaignMessage />
      <LatestNewsPreview count={3} />
      <VisitCounter showCount={false} />
    </>
  );
}
