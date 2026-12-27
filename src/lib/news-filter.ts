/**
 * The news page carries only stories whose headline is clearly about road fuel, oil, duty or driving costs.
 * No imports, so tests can load this file directly.
 */
const ABOUT_FUEL =
  /\b(petrol|diesel|fuel|forecourts?|pump prices?|oil|crude|brent|opec|motorists?|driving costs?|cost of driving|motoring costs?|road tax|vehicle excise|pay[- ]per[- ]mile)\b/i;
const OFF_TOPIC =
  /\b(review(?:ed)?|test drive|road test|first drive|energy bills?|gas bills?|energy price cap|ofgem|heating|electricity|fuel poverty|winter fuel|nuclear fuel|(?:olive|cooking|palm|fish) oil|shopping|discount codes?|best buys?|groceries|grocery|recipes?|rail|train|flights?|airlines?|jet fuel|fossil fuels?|engine oils?|hydraulic|fuel(?:s|led|ling)? (?:fears|concerns|speculation|anger|debate|row|rally|demand for))\b/i;

export function isAboutRoadFuel(title: string): boolean {
  return ABOUT_FUEL.test(title) && !OFF_TOPIC.test(title);
}
