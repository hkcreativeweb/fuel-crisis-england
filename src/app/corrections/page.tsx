import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { Container } from "@/components/ui/Container";
import { LegalPageHeader } from "@/components/ui/LegalPageHeader";
import { corrections } from "@/lib/data/corrections";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = pageMetadata("/corrections", {
  title: "Corrections",
  description: "Factual mistakes we have made, when they were fixed and what changed.",
});

export default function CorrectionsPage() {
  return (
    <>
      <LegalPageHeader title="Corrections" lastUpdated={corrections[0].fixed} />
      <section className="bg-white py-14 sm:py-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-base leading-relaxed text-charcoal-700">
              When we get a fact wrong we fix it and list it here. If you spot a mistake,{" "}
              <Link href="/contact" className="font-semibold text-petrol-600 underline underline-offset-2">tell us</Link>.
            </p>
            <ol className="mt-8 space-y-8">
              {corrections.map((c) => (
                <li key={c.title} className="border-t border-slate-200 pt-6">
                  <h2 className="text-lg font-bold text-navy-900">{c.title}</h2>
                  <p className="mt-1 text-xs text-charcoal-600">Fixed {formatDate(c.fixed)}</p>
                  <dl className="mt-3 space-y-3 text-sm leading-relaxed text-charcoal-700">
                    <div><dt className="font-semibold text-navy-900">What was wrong</dt><dd>{c.wasWrong}</dd></div>
                    <div><dt className="font-semibold text-navy-900">What changed</dt><dd>{c.changed}</dd></div>
                    <div><dt className="font-semibold text-navy-900">Where</dt><dd>{c.pages}</dd></div>
                  </dl>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>
    </>
  );
}
