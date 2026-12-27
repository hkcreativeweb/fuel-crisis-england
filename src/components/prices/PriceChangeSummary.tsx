import { fetchDesnzWeeklyRows, validateWeeklyRows, desnzWeeklySource } from "@/lib/data/desnz-weekly-prices";
import { describeChange, summarise, type FuelSummary } from "@/lib/data/price-summary";
import { formatDate } from "@/lib/utils";

async function load(): Promise<FuelSummary[] | null> {
  try {
    const rows = await fetchDesnzWeeklyRows();
    if (validateWeeklyRows(rows)) return null;
    return (["petrol", "diesel"] as const).map((fuel) => summarise(rows, fuel)!);
  } catch {
    return null;
  }
}

/** What the official weekly figures show has happened to prices. It describes movement only, not causes. */
export async function PriceChangeSummary() {
  const summaries = await load();
  if (!summaries) {
    return <p className="text-sm text-charcoal-700">The GOV.UK weekly figures can&apos;t be read just now, so no comparison is shown.</p>;
  }
  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2">
        {summaries.map((s) => (
          <table key={s.fuel} className="w-full rounded border border-slate-200 bg-white text-left text-sm">
            <caption className="pb-2 text-left font-bold text-navy-900">
              {s.fuel === "petrol" ? "Petrol" : "Diesel"}: {s.latest.toFixed(1)}p a litre, week commencing {formatDate(s.date)}
            </caption>
            <thead className="sr-only">
              <tr><th scope="col">Compared with</th><th scope="col">Price then</th><th scope="col">Change since</th></tr>
            </thead>
            <tbody>
              {[...s.comparisons, { label: `Highest in the past year (${formatDate(s.peak.date)})`, ...s.peak }].map((c) => (
                <tr key={c.label} className="border-t border-slate-200">
                  <th scope="row" className="p-2 font-normal text-charcoal-700">{c.label}</th>
                  <td className="p-2 tabular-nums text-charcoal-700">{c.price.toFixed(1)}p</td>
                  <td className="p-2 font-semibold tabular-nums text-navy-900">{describeChange(c.change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-charcoal-600">
        UK weekly averages from{" "}
        <a href={desnzWeeklySource.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-petrol-600 underline underline-offset-2">
          GOV.UK / DESNZ
        </a>
        . The changes are our subtraction. The figures do not say what caused them.
      </p>
    </div>
  );
}
