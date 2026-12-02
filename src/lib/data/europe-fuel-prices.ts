/**
 * UK and EU-27 fuel prices, sourced directly from primary data:
 *
 * - EU-27 figures: European Commission, "Weekly Oil Bulletin", the
 *   official weekly consumer-price survey across all EU member states.
 *   Downloaded directly as spreadsheets ("prices with taxes", "prices
 *   without taxes", and VAT rates) for the week of 23 November 2026 —
 *   not a secondary aggregator.
 * - UK figures: the same verified GOV.UK/DESNZ weekly price and Fuel
 *   Duty data used throughout the rest of this site (23 November
 *   2026), converted to EUR using the Bank of England's GBP/EUR spot
 *   rate (23 November 2026) for cross-country comparison only.
 *
 * Every country's `vat` is an exact figure — VAT rates are published
 * percentages, and the VAT amount is calculated precisely from the
 * published total price and that rate. `dutyOther` is different: for
 * the UK it is the UK's own exact, published Fuel Duty rate, but for
 * every EU country it is a REMAINDER — the Oil Bulletin's "with tax"
 * figure minus the "without tax" figure minus the calculated VAT
 * amount, which necessarily also folds in any other minor indirect
 * taxes the Oil Bulletin's "Other Indirect Taxes" sheet records for a
 * handful of countries. We label these differently in the UI
 * (`dutyIsExact: true` only for the UK) rather than implying every
 * country's duty figure carries the same precision.
 */

export type FuelTaxBreakdown = {
  totalEUR: number;
  beforeTaxEUR: number;
  vatEUR: number;
  dutyOtherEUR: number;
  vatPercent: number;
};

export type CountryFuelPrice = {
  country: string;
  code: string;
  isUK?: boolean;
  dutyIsExact: boolean;
  petrol: FuelTaxBreakdown;
  diesel: FuelTaxBreakdown;
};

export const europeFuelPriceSource = {
  name: "European Commission — Weekly Oil Bulletin",
  url: "https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en",
  dataDate: "2026-11-23",
  publishedDate: "2026-12-02",
};

export const ukFuelPriceSourceNote = {
  name: "GOV.UK/DESNZ weekly road fuel prices and Fuel Duty rates",
  fxSource: "Bank of England GBP/EUR spot rate, 23 November 2026 (£1 = €1.1951)",
};

export const europeFuelPrices: CountryFuelPrice[] = [
  { country: "United Kingdom", code: "UK", isUK: true, dutyIsExact: true,
    petrol: { totalEUR: 1.936, beforeTaxEUR: 0.98, vatEUR: 0.323, dutyOtherEUR: 0.633, vatPercent: 20 },
    diesel: { totalEUR: 2.31, beforeTaxEUR: 1.292, vatEUR: 0.385, dutyOtherEUR: 0.633, vatPercent: 20 } },
  { country: "Austria", code: "AT", dutyIsExact: false,
    petrol: { totalEUR: 1.57, beforeTaxEUR: 0.761, vatEUR: 0.262, dutyOtherEUR: 0.547, vatPercent: 20 },
    diesel: { totalEUR: 1.986, beforeTaxEUR: 1.179, vatEUR: 0.331, dutyOtherEUR: 0.476, vatPercent: 20 } },
  { country: "Belgium", code: "BE", dutyIsExact: false,
    petrol: { totalEUR: 1.723, beforeTaxEUR: 0.824, vatEUR: 0.299, dutyOtherEUR: 0.6, vatPercent: 21 },
    diesel: { totalEUR: 2.207, beforeTaxEUR: 1.224, vatEUR: 0.383, dutyOtherEUR: 0.6, vatPercent: 21 } },
  { country: "Bulgaria", code: "BG", dutyIsExact: false,
    petrol: { totalEUR: 1.484, beforeTaxEUR: 0.874, vatEUR: 0.247, dutyOtherEUR: 0.363, vatPercent: 20 },
    diesel: { totalEUR: 1.82, beforeTaxEUR: 1.186, vatEUR: 0.303, dutyOtherEUR: 0.33, vatPercent: 20 } },
  { country: "Croatia", code: "HR", dutyIsExact: false,
    petrol: { totalEUR: 1.615, beforeTaxEUR: 0.835, vatEUR: 0.323, dutyOtherEUR: 0.457, vatPercent: 25 },
    diesel: { totalEUR: 1.945, beforeTaxEUR: 1.266, vatEUR: 0.389, dutyOtherEUR: 0.29, vatPercent: 25 } },
  { country: "Cyprus", code: "CY", dutyIsExact: false,
    petrol: { totalEUR: 1.594, beforeTaxEUR: 0.97, vatEUR: 0.255, dutyOtherEUR: 0.37, vatPercent: 19 },
    diesel: { totalEUR: 1.963, beforeTaxEUR: 1.309, vatEUR: 0.313, dutyOtherEUR: 0.341, vatPercent: 19 } },
  { country: "Czechia", code: "CZ", dutyIsExact: false,
    petrol: { totalEUR: 1.568, beforeTaxEUR: 0.771, vatEUR: 0.272, dutyOtherEUR: 0.525, vatPercent: 21 },
    diesel: { totalEUR: 1.775, beforeTaxEUR: 1.14, vatEUR: 0.308, dutyOtherEUR: 0.328, vatPercent: 21 } },
  { country: "Denmark", code: "DK", dutyIsExact: false,
    petrol: { totalEUR: 2.364, beforeTaxEUR: 1.174, vatEUR: 0.473, dutyOtherEUR: 0.717, vatPercent: 25 },
    diesel: { totalEUR: 2.341, beforeTaxEUR: 1.303, vatEUR: 0.468, dutyOtherEUR: 0.57, vatPercent: 25 } },
  { country: "Estonia", code: "EE", dutyIsExact: false,
    petrol: { totalEUR: 1.709, beforeTaxEUR: 0.787, vatEUR: 0.331, dutyOtherEUR: 0.591, vatPercent: 24 },
    diesel: { totalEUR: 2.001, beforeTaxEUR: 1.186, vatEUR: 0.387, dutyOtherEUR: 0.428, vatPercent: 24 } },
  { country: "Finland", code: "FI", dutyIsExact: false,
    petrol: { totalEUR: 2.006, beforeTaxEUR: 0.876, vatEUR: 0.408, dutyOtherEUR: 0.722, vatPercent: 25.5 },
    diesel: { totalEUR: 2.393, beforeTaxEUR: 1.396, vatEUR: 0.486, dutyOtherEUR: 0.511, vatPercent: 25.5 } },
  { country: "France", code: "FR", dutyIsExact: false,
    petrol: { totalEUR: 2.002, beforeTaxEUR: 0.978, vatEUR: 0.334, dutyOtherEUR: 0.69, vatPercent: 20 },
    diesel: { totalEUR: 2.098, beforeTaxEUR: 1.141, vatEUR: 0.35, dutyOtherEUR: 0.607, vatPercent: 20 } },
  { country: "Germany", code: "DE", dutyIsExact: false,
    petrol: { totalEUR: 1.964, beforeTaxEUR: 0.988, vatEUR: 0.314, dutyOtherEUR: 0.662, vatPercent: 19 },
    diesel: { totalEUR: 2.125, beforeTaxEUR: 1.294, vatEUR: 0.339, dutyOtherEUR: 0.492, vatPercent: 19 } },
  { country: "Greece", code: "GR", dutyIsExact: false,
    petrol: { totalEUR: 1.923, beforeTaxEUR: 0.835, vatEUR: 0.372, dutyOtherEUR: 0.715, vatPercent: 24 },
    diesel: { totalEUR: 1.995, beforeTaxEUR: 1.185, vatEUR: 0.386, dutyOtherEUR: 0.424, vatPercent: 24 } },
  { country: "Hungary", code: "HU", dutyIsExact: false,
    petrol: { totalEUR: 1.555, beforeTaxEUR: 0.842, vatEUR: 0.331, dutyOtherEUR: 0.383, vatPercent: 27 },
    diesel: { totalEUR: 1.86, beforeTaxEUR: 1.112, vatEUR: 0.395, dutyOtherEUR: 0.353, vatPercent: 27 } },
  { country: "Ireland", code: "IE", dutyIsExact: false,
    petrol: { totalEUR: 1.947, beforeTaxEUR: 1.032, vatEUR: 0.364, dutyOtherEUR: 0.551, vatPercent: 23 },
    diesel: { totalEUR: 2.114, beforeTaxEUR: 1.31, vatEUR: 0.395, dutyOtherEUR: 0.408, vatPercent: 23 } },
  { country: "Italy", code: "IT", dutyIsExact: false,
    petrol: { totalEUR: 1.942, beforeTaxEUR: 0.919, vatEUR: 0.35, dutyOtherEUR: 0.673, vatPercent: 22 },
    diesel: { totalEUR: 2.195, beforeTaxEUR: 1.166, vatEUR: 0.396, dutyOtherEUR: 0.633, vatPercent: 22 } },
  { country: "Latvia", code: "LV", dutyIsExact: false,
    petrol: { totalEUR: 1.719, beforeTaxEUR: 0.869, vatEUR: 0.298, dutyOtherEUR: 0.552, vatPercent: 21 },
    diesel: { totalEUR: 1.967, beforeTaxEUR: 1.228, vatEUR: 0.341, dutyOtherEUR: 0.398, vatPercent: 21 } },
  { country: "Lithuania", code: "LT", dutyIsExact: false,
    petrol: { totalEUR: 1.717, beforeTaxEUR: 0.857, vatEUR: 0.298, dutyOtherEUR: 0.562, vatPercent: 21 },
    diesel: { totalEUR: 2.154, beforeTaxEUR: 1.227, vatEUR: 0.374, dutyOtherEUR: 0.554, vatPercent: 21 } },
  { country: "Luxembourg", code: "LU", dutyIsExact: false,
    petrol: { totalEUR: 1.559, beforeTaxEUR: 0.806, vatEUR: 0.227, dutyOtherEUR: 0.526, vatPercent: 17 },
    diesel: { totalEUR: 1.904, beforeTaxEUR: 1.205, vatEUR: 0.277, dutyOtherEUR: 0.422, vatPercent: 17 } },
  { country: "Malta", code: "MT", dutyIsExact: false,
    petrol: { totalEUR: 1.34, beforeTaxEUR: 0.586, vatEUR: 0.204, dutyOtherEUR: 0.549, vatPercent: 18 },
    diesel: { totalEUR: 1.21, beforeTaxEUR: 0.553, vatEUR: 0.185, dutyOtherEUR: 0.472, vatPercent: 18 } },
  { country: "Netherlands", code: "NL", dutyIsExact: false,
    petrol: { totalEUR: 2.104, beforeTaxEUR: 0.891, vatEUR: 0.365, dutyOtherEUR: 0.848, vatPercent: 21 },
    diesel: { totalEUR: 2.22, beforeTaxEUR: 1.277, vatEUR: 0.385, dutyOtherEUR: 0.558, vatPercent: 21 } },
  { country: "Poland", code: "PL", dutyIsExact: false,
    petrol: { totalEUR: 1.308, beforeTaxEUR: 0.868, vatEUR: 0.245, dutyOtherEUR: 0.195, vatPercent: 23 },
    diesel: { totalEUR: 1.626, beforeTaxEUR: 1.189, vatEUR: 0.304, dutyOtherEUR: 0.133, vatPercent: 23 } },
  { country: "Portugal", code: "PT", dutyIsExact: false,
    petrol: { totalEUR: 1.856, beforeTaxEUR: 0.882, vatEUR: 0.347, dutyOtherEUR: 0.627, vatPercent: 23 },
    diesel: { totalEUR: 2.04, beforeTaxEUR: 1.197, vatEUR: 0.381, dutyOtherEUR: 0.461, vatPercent: 23 } },
  { country: "Romania", code: "RO", dutyIsExact: false,
    petrol: { totalEUR: 1.694, beforeTaxEUR: 0.828, vatEUR: 0.294, dutyOtherEUR: 0.572, vatPercent: 21 },
    diesel: { totalEUR: 1.964, beforeTaxEUR: 1.23, vatEUR: 0.341, dutyOtherEUR: 0.393, vatPercent: 21 } },
  { country: "Slovakia", code: "SK", dutyIsExact: false,
    petrol: { totalEUR: 1.571, beforeTaxEUR: 0.724, vatEUR: 0.294, dutyOtherEUR: 0.554, vatPercent: 23 },
    diesel: { totalEUR: 1.854, beforeTaxEUR: 1.1, vatEUR: 0.347, dutyOtherEUR: 0.408, vatPercent: 23 } },
  { country: "Slovenia", code: "SI", dutyIsExact: false,
    petrol: { totalEUR: 1.482, beforeTaxEUR: 0.775, vatEUR: 0.267, dutyOtherEUR: 0.44, vatPercent: 22 },
    diesel: { totalEUR: 1.833, beforeTaxEUR: 1.149, vatEUR: 0.33, dutyOtherEUR: 0.353, vatPercent: 22 } },
  { country: "Spain", code: "ES", dutyIsExact: false,
    petrol: { totalEUR: 1.56, beforeTaxEUR: 1.017, vatEUR: 0.271, dutyOtherEUR: 0.273, vatPercent: 21 },
    diesel: { totalEUR: 1.792, beforeTaxEUR: 1.302, vatEUR: 0.311, dutyOtherEUR: 0.179, vatPercent: 21 } },
  { country: "Sweden", code: "SE", dutyIsExact: false,
    petrol: { totalEUR: 1.359, beforeTaxEUR: 0.875, vatEUR: 0.272, dutyOtherEUR: 0.213, vatPercent: 25 },
    diesel: { totalEUR: 1.814, beforeTaxEUR: 1.312, vatEUR: 0.363, dutyOtherEUR: 0.139, vatPercent: 25 } },
];

export const eu27AveragePetrolEUR = 1.778;
export const eu27AverageDieselEUR = 2.0;
