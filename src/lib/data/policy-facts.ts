/**
 * THE one place for policy facts: rates, dates and their legal status.
 * Pages read from here; they never type a rate or a policy date themselves.
 *
 * `checked`  the day the source was last opened and compared with this entry.
 * `reviewBy` the day by which someone must check it again.
 * `status`   "law" (enacted) or "announced" (government decision, not yet law).
 *
 * This file has no imports on purpose, so tests can load it directly.
 */

export type PolicyFact = {
  id: string;
  label: string;
  value: number;
  unit: string;
  start: string; // ISO date the value applies from
  end: string | null; // last day it applies under the cited source, if stated
  status: "law" | "announced";
  source: string;
  sourceUrl: string;
  checked: string;
  reviewBy: string;
};

const OOTLAR_ANNEX_A =
  "https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/annex-a-rates-and-allowances";

export const budget2026 = {
  date: "2026-10-28",
  source: "HMRC, Budget 2026: Overview of tax legislation and rates (OOTLAR), Annex A",
  sourceUrl: OOTLAR_ANNEX_A,
  checked: "2026-12-27",
};

/** The temporary 5p cut: the current rate and the law that keeps it in place. */
export const fuelDutyCurrent: PolicyFact = {
  id: "fuel-duty-current",
  label: "Fuel Duty, petrol and diesel",
  value: 52.95,
  unit: "pence per litre",
  start: "2022-03-23",
  end: "2027-06-30",
  status: "law",
  source: "Excise Duties (Surcharges or Rebates) (Hydrocarbon Oils etc.) Order 2022 (Continuation) Order 2026 (SI 2026/1299)",
  sourceUrl: "https://www.legislation.gov.uk/uksi/2026/1299/made",
  checked: "2026-12-27",
  reviewBy: "2027-03-31",
};

export const fuelDutyJuly2027: PolicyFact = {
  id: "fuel-duty-july-2027",
  label: "Fuel Duty, petrol and diesel",
  value: 60.59,
  unit: "pence per litre",
  start: "2027-07-01",
  end: null,
  status: "announced",
  source: budget2026.source,
  sourceUrl: OOTLAR_ANNEX_A,
  checked: "2026-12-27",
  reviewBy: "2027-03-31",
};

export const vatOnFuel: PolicyFact = {
  id: "vat-road-fuel",
  label: "VAT on road fuel",
  value: 20,
  unit: "per cent",
  start: "2011-01-04",
  end: null,
  status: "law",
  source: "GOV.UK: VAT rates",
  sourceUrl: "https://www.gov.uk/vat-rates",
  checked: "2026-12-27",
  reviewBy: "2027-04-30",
};

/** Vehicle tax for cars registered on or after 1 April 2017, second year onwards (petrol, diesel and electric). */
export const vedStandard: PolicyFact = {
  id: "ved-standard",
  label: "Vehicle tax, standard yearly rate",
  value: 200,
  unit: "pounds per year",
  start: "2026-04-01",
  end: "2027-03-31",
  status: "law",
  source: "GOV.UK: Vehicle tax rate tables",
  sourceUrl: "https://www.gov.uk/vehicle-tax-rate-tables",
  checked: "2026-12-27",
  reviewBy: "2027-04-01",
};

export const evedElectric: PolicyFact = {
  id: "eved-electric",
  label: "Electric Vehicle Excise Duty, battery electric cars",
  value: 3,
  unit: "pence per mile",
  start: "2028-04-01",
  end: null,
  status: "announced",
  source: "HMRC, Budget 2026: Overview of tax legislation and rates (OOTLAR), section 1.76",
  sourceUrl:
    "https://www.gov.uk/government/publications/budget-2026-overview-of-tax-legislation-and-rates-ootlar/budget-2026-overview-of-tax-legislation-and-rates-ootlar",
  checked: "2026-12-27",
  reviewBy: "2027-04-30",
};

export const policyFacts: PolicyFact[] = [fuelDutyCurrent, fuelDutyJuly2027, vatOnFuel, vedStandard, evedElectric];

/** "2027-07-01" -> "1 July 2027" */
export function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * The duty rate that applies on a date from 23 March 2022 onwards. The July
 * 2027 rate is used from that date; pages must still show its status.
 */
export function dutyFactOn(isoDate: string): PolicyFact {
  return isoDate >= fuelDutyJuly2027.start ? fuelDutyJuly2027 : fuelDutyCurrent;
}

/** One plain statement of where Fuel Duty stands, shared by the MP message and the pages. */
export function dutyStatement(isoDate: string): string {
  const now = dutyFactOn(isoDate);
  if (now === fuelDutyCurrent) {
    return (
      `Fuel Duty is ${now.value}p a litre and has been since ${longDate(now.start)}. ` +
      `Under current law that rate applies until ${longDate(now.end!)}. ` +
      `At Budget 2026 the Government announced a rise to ${fuelDutyJuly2027.value}p from ${longDate(fuelDutyJuly2027.start)}` +
      (fuelDutyJuly2027.status === "law" ? "." : "; that rise is not yet law.")
    );
  }
  return (
    `Fuel Duty of ${now.value}p a litre applies from ${longDate(now.start)}` +
    (now.status === "law" ? "." : ", as announced at Budget 2026. Check whether it has been passed into law.")
  );
}

/** Short line for the next change, or null once it has happened. */
export function nextDutyNote(isoDate: string): string | null {
  if (isoDate >= fuelDutyJuly2027.start) return null;
  const law = fuelDutyJuly2027.status === "law" ? "" : " (announced at Budget 2026, not yet law)";
  return `${fuelDutyJuly2027.value}p from ${longDate(fuelDutyJuly2027.start)}${law}`;
}

export type TaxShare = { duty: number; vat: number; share: number; verdict: "most" | "about half" | "less than half" };

/** Fuel Duty plus VAT as a share of the pump price. VAT is inside the pump price. */
export function taxShare(pumpPence: number, dutyPence: number, vatPercent: number = vatOnFuel.value): TaxShare {
  const vat = pumpPence - pumpPence / (1 + vatPercent / 100);
  const share = ((dutyPence + vat) / pumpPence) * 100;
  const rounded = Math.round(share);
  return { duty: dutyPence, vat, share, verdict: rounded === 50 ? "about half" : rounded > 50 ? "most" : "less than half" };
}

/** Wording for "Most of what I pay at the pump is tax", worked out from the current prices. */
export function mostlyTaxWording(petrolPence: number, dieselPence: number, isoDate: string): { shows: string; context: string } {
  const duty = dutyFactOn(isoDate).value;
  const petrol = taxShare(petrolPence, duty);
  const diesel = taxShare(dieselPence, duty);
  const say = (fuel: string, t: TaxShare) => {
    const pct = `about ${Math.round(t.share)}%`;
    if (t.verdict === "most") return `For ${fuel}, yes: tax is ${pct} of the average price, so more than half.`;
    if (t.verdict === "about half") return `For ${fuel}, it is close to even: tax is ${pct} of the average price.`;
    return `For ${fuel}, no: tax is ${pct} of the average price, so less than half.`;
  };
  const differ = petrol.verdict !== diesel.verdict;
  return {
    shows: `${say("petrol", petrol)} ${say("diesel", diesel)}`,
    context:
      (differ ? "Petrol and diesel give different answers because duty is the same on both, and diesel costs more, so duty is a smaller share of it. " : "") +
      "Fuel Duty is a fixed amount per litre, so its share falls when pump prices rise and grows when they fall. VAT is always one-sixth of the pump price at the 20% rate.",
  };
}

/** Fuel Duty plus the VAT inside the pump price, in pounds, for a number of litres. */
export function taxPaid(litres: number, pumpPence: number, dutyPence: number, vatPercent: number): number {
  return (litres * (dutyPence + (pumpPence * vatPercent) / (100 + vatPercent))) / 100;
}

/** Extra pounds for those litres if the July 2027 duty rise, and the VAT on it, reached the pump in full. */
export function julyRiseCost(litres: number): number {
  return (litres * (fuelDutyJuly2027.value - fuelDutyCurrent.value) * (1 + vatOnFuel.value / 100)) / 100;
}
