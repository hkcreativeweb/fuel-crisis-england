"use client";

import { useState } from "react";
import type { FuelSummary } from "@/lib/data/price-summary";
import { formatGBP, formatDate, cn } from "@/lib/utils";

/** What the same tank of fuel costs now and cost earlier, at the UK weekly average. Runs in the browser; nothing is stored. */
export function TankCompare({ summaries }: { summaries: FuelSummary[] }) {
  const [fuel, setFuel] = useState<"petrol" | "diesel">("petrol");
  const [litres, setLitres] = useState(50);
  const s = summaries.find((x) => x.fuel === fuel)!;
  const valid = Number.isFinite(litres) && litres >= 1 && litres <= 200;
  const cost = (pence: number) => (litres * pence) / 100;

  return (
    <div className="rounded border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-end gap-4">
        <div role="group" aria-label="Fuel type" className="inline-flex rounded-md border border-slate-300 p-1">
          {(["petrol", "diesel"] as const).map((f) => (
            <button key={f} type="button" aria-pressed={fuel === f} onClick={() => setFuel(f)} className={cn("min-h-11 min-w-24 rounded px-4 text-sm font-semibold capitalize", fuel === f ? "bg-navy-900 text-white" : "text-navy-900")}>
              {f}
            </button>
          ))}
        </div>
        <label className="text-sm font-semibold text-navy-900">
          Litres you put in
          <input type="number" inputMode="numeric" min={1} max={200} value={Number.isFinite(litres) ? litres : ""} onChange={(e) => setLitres(e.target.valueAsNumber)} className="mt-1 block min-h-11 w-28 rounded-md border border-slate-300 px-3 text-base font-normal" />
        </label>
      </div>

      <div aria-live="polite" className="mt-4">
        {valid ? (
          <>
            <p className="text-lg font-extrabold text-navy-900">
              {formatGBP(cost(s.latest))} now <span className="text-sm font-normal text-charcoal-600">(week commencing {formatDate(s.date)})</span>
            </p>
            <ul className="mt-2 space-y-1 text-sm text-charcoal-700">
              {s.comparisons.map((c) => {
                const diff = cost(s.latest) - cost(c.price);
                return (
                  <li key={c.label}>
                    {c.label}: {formatGBP(cost(c.price))}, so today&apos;s fill is <strong className="text-navy-900">{Math.abs(diff) < 0.005 ? "the same" : `${formatGBP(Math.abs(diff))} ${diff > 0 ? "more" : "less"}`}</strong>.
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="text-sm font-semibold text-red-700">Enter between 1 and 200 litres.</p>
        )}
      </div>
      <p className="mt-3 text-xs text-charcoal-600">UK weekly averages from GOV.UK / DESNZ, not the price at your station. 50 litres is an example: change it to yours.</p>
    </div>
  );
}
