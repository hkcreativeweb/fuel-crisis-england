import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  dutyFactOn,
  dutyStatement,
  nextDutyNote,
  taxShare,
  mostlyTaxWording,
  policyFacts,
  taxPaid,
  julyRiseCost,
} from "../src/lib/data/policy-facts.ts";

test("duty rate changes on 1 July 2027 and not before", () => {
  for (const day of ["2026-12-31", "2027-01-01", "2027-03-01", "2027-06-30"]) assert.equal(dutyFactOn(day).value, 52.95, day);
  assert.equal(dutyFactOn("2027-07-01").value, 60.59);
});

test("the July 2027 rise is described as not yet law", () => {
  assert.equal(dutyFactOn("2027-07-01").status, "announced");
  assert.match(nextDutyNote("2026-12-27"), /60\.59p from 1 July 2027 .*not yet law/);
  assert.equal(nextDutyNote("2027-07-01"), null);
});

test("MP message states the current rate, its start and the announced rise", () => {
  const text = dutyStatement("2027-01-02");
  assert.match(text, /52\.95p a litre and has been since 23 March 2022/);
  assert.match(text, /until 30 June 2027/);
  assert.match(text, /60\.59p from 1 July 2027; that rise is not yet law/);
  assert.doesNotMatch(text, /55\.95|57\.95|January 2027/);
  assert.match(readFileSync("src/lib/data/mp-topics.ts", "utf8"), /dutyStatement\(today\)/);
});

test("tax share: duty plus the VAT inside the pump price", () => {
  const t = taxShare(120, 52.95, 20);
  assert.equal(t.vat.toFixed(2), "20.00");
  assert.equal(t.share.toFixed(2), "60.79");
  assert.equal(t.verdict, "most");
});

test("claim wording follows the live percentage, per fuel", () => {
  const w = mostlyTaxWording(148.3, 181.7, "2026-12-27");
  assert.match(w.shows, /For petrol, yes: tax is about 52%/);
  assert.match(w.shows, /For diesel, no: tax is about 46%/);
  assert.match(w.context, /different answers/);
  assert.match(mostlyTaxWording(160, 190, "2026-12-27").shows, /For petrol, it is close to even/);
});

test("every policy fact has a source and a review date after it was checked", () => {
  for (const f of policyFacts) {
    assert.match(f.sourceUrl, /^https:\/\/(www\.)?(gov\.uk|legislation\.gov\.uk)\//, f.id);
    assert.ok(f.reviewBy > f.checked, f.id);
  }
});

test("no page or component types a current or future duty rate", () => {
  const allowed = /policy-facts|pump-price-history|yearly-snapshots|fuel-duty-timeline|FuelDutyHistoryTable|corrections/;
  const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
  const bad = walk("src").filter((f) => /\.tsx?$/.test(f) && !allowed.test(f) && /52\.95|55\.95|60\.59/.test(readFileSync(f, "utf8")));
  assert.deepEqual(bad, []);
});

test("fuel cost tool: tax paid and the July 2027 rise", () => {
  assert.equal(taxPaid(100, 120, 52.95, 20).toFixed(2), "72.95");
  assert.equal(julyRiseCost(1000).toFixed(2), "91.68");
});
