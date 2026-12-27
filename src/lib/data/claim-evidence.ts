import { dutyFactOn, mostlyTaxWording, nextDutyNote } from "@/lib/data/policy-facts";
import "server-only";

import type { ClaimEvidence } from "@/components/faq/ClaimChecker";
import { getLatestUkWeeklyAverage, desnzWeeklySource } from "@/lib/data/desnz-weekly-prices";
import { fuelDutyTimeline } from "@/lib/data/fuel-duty-timeline";
import { getEuropeData } from "@/lib/data/europe-live";
import { cmaMarginPoints, cmaMarginSource, cmaPassThroughFindings } from "@/lib/data/cma-margins";
import { formatDate } from "@/lib/utils";

/**
 * Evidence for the "Check the claim" tool. Every number is read from an
 * existing, sourced dataset on this site; nothing here is typed in fresh.
 * Claims are common statements people make about fuel prices, written
 * neutrally, with no true/false verdict.
 */
export async function getClaimEvidence(): Promise<ClaimEvidence[]> {
  const { figures } = await getLatestUkWeeklyAverage();
  const petrol = figures.petrol.current;
  const today = new Date().toISOString().slice(0, 10);
  const dated = fuelDutyTimeline.filter((e) => e.ratePencePerLitre !== null).sort((a, b) => a.date.localeCompare(b.date));
  const duty = dutyFactOn(today);
  const dutyRate = duty.value;
  const vat = petrol / 6; // 20% VAT is one-sixth of a VAT-inclusive price
  const nextDuty = nextDutyNote(today);
  // When the current rate first took effect, and what it replaced (a cut or a rise).
  let sinceIndex = dated.findIndex((e) => e.ratePencePerLitre === dutyRate);
  if (sinceIndex < 0) sinceIndex = dated.length - 1;
  const since = dated[sinceIndex];
  const previousRate = sinceIndex > 0 ? dated[sinceIndex - 1].ratePencePerLitre : null;
  const diesel = figures.diesel.current;
  const tax = mostlyTaxWording(petrol, diesel, today);

  const { prices: europeFuelPrices, source: europeFuelPriceSource } = await getEuropeData();
  const byPetrol = [...europeFuelPrices].sort((a, b) => b.petrol.totalEUR - a.petrol.totalEUR);
  const ukRank = byPetrol.findIndex((c) => c.isUK) + 1;
  const uk = byPetrol[ukRank - 1];
  const top = byPetrol[0];

  const latestMargins = cmaMarginPoints[cmaMarginPoints.length - 1];
  const marginPeriods = cmaMarginPoints.filter((p) => p.supermarketsPencePerLitre !== null && p.nonSupermarketsPencePerLitre !== null);
  const supermarketLower = marginPeriods.filter((p) => p.supermarketsPencePerLitre! < p.nonSupermarketsPencePerLitre!).length;
  const weekLabel = figures.petrol.dataPeriod;

  return [
    {
      id: "mostly-tax",
      claim: "Most of what I pay at the pump is tax.",
      figures: [
        { label: "Average petrol price", value: `${petrol.toFixed(1)}p` },
        { label: "Fuel Duty", value: `${dutyRate}p` },
        { label: "VAT (calculated)", value: `${vat.toFixed(1)}p` },
      ],
      shows: tax.shows,
      context: tax.context,
      date: `${weekLabel}; Fuel Duty rate in force`,
      source: { name: desnzWeeklySource.name, url: desnzWeeklySource.url },
    },
    {
      id: "duty-keeps-rising",
      claim: "Fuel Duty keeps going up.",
      figures: [
        { label: "Current rate", value: `${dutyRate}p` },
        ...(previousRate !== null ? [{ label: "Previous rate", value: `${previousRate}p` }] : []),
      ],
      shows: `Fuel Duty has been ${dutyRate}p a litre since ${since ? formatDate(since.date) : "its last change"}${
        previousRate !== null ? `, when it was ${previousRate > dutyRate ? "cut" : "raised"} from ${previousRate}p` : ""
      }. It has not changed since.${
        nextDuty ? ` A rise has been announced: ${nextDuty}.` : ""
      }`,
      context: "Whether a rate is current, scheduled or only proposed is labelled on the full Fuel Duty timeline.",
      date: "Current rate",
      source: { name: duty.source, url: duty.sourceUrl },
    },
    {
      id: "most-expensive-in-europe",
      claim: "The UK has the most expensive petrol in Europe.",
      figures: [
        { label: "UK rank (1 = most expensive)", value: `${ukRank} of ${byPetrol.length}` },
        { label: "UK petrol", value: `€${uk.petrol.totalEUR.toFixed(2)}/L` },
        { label: `Most expensive (${top.country})`, value: `€${top.petrol.totalEUR.toFixed(2)}/L` },
      ],
      shows: `In that week, UK petrol was the ${ukRank}${ukRank === 1 ? "st" : ukRank === 2 ? "nd" : ukRank === 3 ? "rd" : "th"} most expensive of ${byPetrol.length} countries (the UK and the 27 EU members).`,
      context:
        "Prices are converted to euros, so exchange-rate moves change the ranking. Wages and living costs also differ between countries, so a lower price isn't necessarily more affordable.",
      date: `Week of ${formatDate(europeFuelPriceSource.dataDate)}`,
      source: { name: europeFuelPriceSource.name, url: europeFuelPriceSource.url },
    },
    {
      id: "supermarkets-margins",
      claim: "Supermarkets make less per litre than other forecourts.",
      figures: [
        { label: `Supermarkets, ${latestMargins.period}`, value: `${latestMargins.supermarketsPencePerLitre}p` },
        { label: `Other retailers, ${latestMargins.period}`, value: `${latestMargins.nonSupermarketsPencePerLitre}p` },
        { label: "All retailers", value: `${latestMargins.allRetailersPencePerLitre}p` },
      ],
      shows: `${
        supermarketLower === marginPeriods.length
          ? "In each period shown, supermarkets' average petrol margin per litre was lower than other retailers'"
          : `Supermarkets' average petrol margin was lower in ${supermarketLower} of ${marginPeriods.length} periods shown`
      } (${marginPeriods.map((p) => `${p.period}: ${p.supermarketsPencePerLitre}p vs ${p.nonSupermarketsPencePerLitre}p`).join("; ")}).`,
      context:
        "A margin isn't profit: it has to cover staff, rent, energy and card fees. Individual stations vary, and a higher price isn't automatically wrongdoing.",
      date: `Published ${cmaMarginSource.publicationDate}`,
      source: { name: cmaMarginSource.name, url: cmaMarginSource.url },
    },
    {
      id: "falls-as-fast",
      claim: "When oil prices fall, pump prices fall just as fast.",
      figures: [],
      shows: cmaPassThroughFindings.petrol,
      context: cmaPassThroughFindings.nextReport,
      date: `Published ${cmaMarginSource.publicationDate}`,
      source: { name: cmaMarginSource.name, url: cmaMarginSource.url },
    },
  ];
}
