import { MAX_AGE_DAYS, isOutOfDate, todayIso, type SourceId } from "@/lib/data/freshness";

/** A visible warning beside a figure that is older than its source allows. Renders nothing while in date. */
export function OutOfDate({ source, date }: { source: SourceId; date: string | null | undefined }) {
  if (!isOutOfDate(source, date, todayIso())) return null;
  return (
    <span className="inline-block rounded border border-amber-600 bg-amber-50 px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide text-amber-900" title={`Older than ${MAX_AGE_DAYS[source]} days`}>
      Out of date
    </span>
  );
}
