import { fuelDutyCurrent, vatOnFuel, longDate } from "@/lib/data/policy-facts";

/**
 * Fuel duty and VAT figures are only ever shown when sourced from a
 * verified, cited official publication (e.g. GOV.UK / HMRC / HM Treasury).
 */
export type TaxFigure = {
  label: string;
  verified: boolean;
  value: string | null;
  effectiveFrom: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
};

export const fuelDutyFigure: TaxFigure = {
  label: "Fuel duty (per litre, petrol and diesel)",
  verified: true,
  value: `${fuelDutyCurrent.value} pence per litre`,
  effectiveFrom: `A temporary 5p/litre cut, in place since ${longDate(fuelDutyCurrent.start)}, law until ${longDate(fuelDutyCurrent.end!)}.`,
  sourceName: fuelDutyCurrent.source,
  sourceUrl: fuelDutyCurrent.sourceUrl,
};

export const vatOnFuelFigure: TaxFigure = {
  label: "VAT on fuel (applied to price + duty)",
  verified: true,
  value: `${vatOnFuel.value}% (standard rate)`,
  effectiveFrom: "Petrol and diesel are not on GOV.UK's reduced or zero-rate lists, so the standard rate applies.",
  sourceName: "GOV.UK: VAT rates",
  sourceUrl: "https://www.gov.uk/vat-rates",
};
