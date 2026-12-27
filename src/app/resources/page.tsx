import { FuelQuiz } from "@/components/home/FuelQuiz";
import { getLatestUkWeeklyAverage } from "@/lib/data/desnz-weekly-prices";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { FAQAccordion } from "@/components/faq/FAQAccordion";
import { faqs } from "@/lib/data/faqs";
import { ClaimChecker } from "@/components/faq/ClaimChecker";
import { getClaimEvidence } from "@/lib/data/claim-evidence";

export const metadata: Metadata = pageMetadata("/resources", {
  title: "Resources & FAQs",
  description: "Frequently asked questions about fuel prices, Fuel Duty and saving on fuel, plus a tool to check common fuel-price claims against official figures.",
});

export default async function ResourcesPage() {
  const { figures } = await getLatestUkWeeklyAverage();
  const claims = await getClaimEvidence();
  return (
    <>
      <section className="bg-navy-950 py-14 sm:py-16">
        <Container>
          <SectionHeading as="h1"
            tone="dark"
            eyebrow="Resources"
            title="Frequently asked questions"
            description="Straightforward answers on fuel prices, tax, savings, and how to get involved."
          />
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <div className="mx-auto max-w-3xl">
            <FAQAccordion items={faqs} headingLevel="h2" />
          </div>
        </Container>
      </section>

      <section id="check-the-claim" className="scroll-mt-24 bg-slate-50 py-14 sm:py-16">
        <Container>
          <div className="mx-auto max-w-3xl">
            <SectionHeading
              eyebrow="Check the claim"
              title="What do the figures actually show?"
              description="Pick a common claim about fuel prices and see the relevant official figures, with dates, context and sources. No verdicts: just the evidence and its limits."
            />
            <div className="mt-8">
              <ClaimChecker claims={claims} />
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <Container className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold text-navy-900">Looking for official sources?</h2>
            <p className="mt-2 max-w-xl text-sm text-charcoal-700">
              See our Sources page for links to GOV.UK, UK Parliament, ONS, the CMA, and more.
            </p>
          </div>
          <LinkButton href="/sources" size="lg">
            View Sources
          </LinkButton>
        </Container>
      </section>
      <FuelQuiz petrolPence={figures.petrol.current} dataPeriod={figures.petrol.dataPeriod} />
    </>
  );
}
