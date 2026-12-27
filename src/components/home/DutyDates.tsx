import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { fuelDutyCurrent, fuelDutyJuly2027, longDate } from "@/lib/data/policy-facts";

export function DutyDates() {
  const rows = [
    { fact: fuelDutyCurrent, when: `Now, until ${longDate(fuelDutyCurrent.end!)}`, status: "Law" },
    { fact: fuelDutyJuly2027, when: `From ${longDate(fuelDutyJuly2027.start)}`, status: "Announced, not yet law" },
  ];
  return (
    <section id="duty-dates" className="scroll-mt-24 border-t border-slate-200 bg-white py-10 sm:py-14">
      <Container>
        <SectionHeading eyebrow="Duty dates" title="Fuel Duty: now and next" />
        <ul className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
          {rows.map(({ fact, when, status }) => (
            <li key={fact.id} className="rounded border border-slate-200 p-4">
              <p className="text-2xl font-extrabold tabular-nums text-navy-900">{fact.value}p a litre</p>
              <p className="mt-1 text-sm text-charcoal-700">{when}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-charcoal-600">{status}</p>
              <a href={fact.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block py-2 text-xs font-semibold text-petrol-600 underline underline-offset-2">
                Official source<span className="sr-only">: {fact.source} (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <Link href="/fuel-duty-and-tax#timeline" className="mt-3 inline-block py-2 text-sm font-semibold text-petrol-600 underline underline-offset-2">
          Full Fuel Duty timeline
        </Link>
      </Container>
    </section>
  );
}
