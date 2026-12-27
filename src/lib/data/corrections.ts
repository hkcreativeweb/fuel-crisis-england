/** Public record of factual mistakes on this site. Newest first. Add an entry whenever a published fact is corrected. */
export type Correction = { fixed: string; title: string; wasWrong: string; changed: string; pages: string };

export const corrections: Correction[] = [
  {
    fixed: "2026-12-27",
    title: "Future Fuel Duty rates",
    wasWrong:
      "We said Budget 2026 had not yet taken place, and that duty would rise to 55.95p on 1 January 2027 and 57.95p on 1 March 2027. Budget 2026 was held on 28 October 2026 and cancelled both rises.",
    changed:
      "We now show 52.95p as law until 30 June 2027, and 60.59p from 1 July 2027 as announced but not yet law.",
    pages: "Home, About, Fuel prices, Fuel Duty and tax, timelines, policy demands, policy simulator, Take Action and the Ask Your MP message.",
  },
  {
    fixed: "2026-12-27",
    title: "How long the current duty rate has applied",
    wasWrong: "We said the 52.95p rate had been in force since 15 June 2026. That was only the date of one of the orders extending it.",
    changed: "We now say the rate has been unchanged since 23 March 2022.",
    pages: "Fuel prices, Take Action, Sources.",
  },
  {
    fixed: "2026-12-27",
    title: "\u201cMost of what I pay at the pump is tax\u201d",
    wasWrong: "Our claim checker said tax was close to half but not most of the petrol price, even when the figure it showed was above 50%.",
    changed: "The answer is now worked out from the latest prices, separately for petrol and diesel.",
    pages: "Resources and claim checker.",
  },
  {
    fixed: "2026-12-27",
    title: "Vehicle tax in the electric car comparison",
    wasWrong: "The calculator assumed \u00a310 a year for an electric car and \u00a3190 for a petrol or diesel car. \u00a310 is a first-year rate only.",
    changed: "Both now start at the standard rate of \u00a3200 a year, and the announced pay-per-mile charge is explained.",
    pages: "Fuel vs electric.",
  },
  {
    fixed: "2026-12-27",
    title: "Default price in the savings calculator",
    wasWrong: "The calculator started from a fixed 168p a litre for both petrol and diesel.",
    changed: "It now starts from the latest weekly average for the fuel you choose.",
    pages: "Save fuel money.",
  },
  {
    fixed: "2026-12-02",
    title: "VAT rates for Estonia and Poland",
    wasWrong: "Our Europe comparison used 22% VAT for Estonia and 8% for Poland. The European Commission listed 24% and 23%.",
    changed: "Both rates and the tax breakdowns built from them were corrected.",
    pages: "Europe compared.",
  },
];
