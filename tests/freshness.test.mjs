import test from "node:test";
import assert from "node:assert/strict";
import { isOutOfDate } from "../src/lib/data/freshness.ts";
import { summarise, describeChange } from "../src/lib/data/price-summary.ts";
import { findPolicyProblems } from "../scripts/policy-checks.mjs";

test("a figure is out of date only after its source's limit", () => {
  assert.equal(isOutOfDate("brent", "2026-12-18", "2026-12-27"), false);
  assert.equal(isOutOfDate("brent", "2026-09-18", "2026-12-27"), true);
  assert.equal(isOutOfDate("pumpPrices", "2026-12-21", "2026-12-31"), false);
  assert.equal(isOutOfDate("pumpPrices", "2026-12-21", "2027-01-01"), true);
  assert.equal(isOutOfDate("retailerMargins", "18 August 2026", "2026-12-27"), false);
  assert.equal(isOutOfDate("cpi", "", "2026-12-27"), true);
});

const fact = { id: "x", status: "law", start: "2026-01-01", reviewBy: "2027-03-31" };

test("build check fails on a passed review date or an announced rate that has started", () => {
  assert.deepEqual(findPolicyProblems([fact], [], "2027-03-30"), []);
  assert.equal(findPolicyProblems([fact], [], "2027-03-31").length, 1);
  assert.equal(findPolicyProblems([{ ...fact, status: "announced" }], [], "2026-06-01").length, 1);
});

test("build check catches a past date called scheduled, but not history", () => {
  const scan = (text) => findPolicyProblems([], [{ path: "p.tsx", text }], "2027-02-01").length;
  assert.equal(scan("Scheduled from 1 January 2027"), 1);
  assert.equal(scan("Scheduled from 1 July 2027"), 0);
  assert.equal(scan("cancelled the previously scheduled September 2026 rise"), 0);
});

test("price summary compares a week, 12 weeks, a year and the past year's peak", () => {
  const start = Date.parse("2025-12-22");
  const rows = Array.from({ length: 53 }, (_, i) => ({ date: new Date(start + i * 7 * 86_400_000).toISOString().slice(0, 10), petrol: i === 30 ? 170 : 130 + i / 10, diesel: 150 }));
  const s = summarise(rows, "petrol");
  assert.deepEqual(s.comparisons.map((c) => c.change), [0.1, 1.2, 5.2]);
  assert.equal(s.peak.price, 170);
  assert.equal(describeChange(s.peak.change), "down 34.8p");
  assert.equal(summarise(rows.slice(-3), "diesel").comparisons.length, 1);
});
