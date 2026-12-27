/** The words-and-numbers version of a chart: a one-line summary and a table that opens on request. */
export function ChartData({ summary, caption, columns, rows }: { summary: string; caption: string; columns: string[]; rows: (string | number)[][] }) {
  return (
    <div className="mt-3 text-xs leading-relaxed text-charcoal-700">
      <p>{summary}</p>
      <details className="mt-1">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-petrol-600 underline underline-offset-2">Show the figures as a table</summary>
        <div className="max-h-72 overflow-auto" tabIndex={0} role="region" aria-label={caption}>
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c} scope="col" className="border-b border-slate-300 p-2 font-semibold text-navy-900">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([first, ...rest]) => (
                <tr key={first} className="border-b border-slate-100">
                  <th scope="row" className="p-2 font-normal">{first}</th>
                  {rest.map((v, i) => (
                    <td key={i} className="p-2 tabular-nums">{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
