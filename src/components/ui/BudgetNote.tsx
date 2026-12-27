import { budget2026, fuelDutyCurrent, fuelDutyJuly2027 } from "@/lib/data/policy-facts";
import { formatDate, cn } from "@/lib/utils";

/** Says where Fuel Duty stands after Budget 2026, so an announced rate is never read as law. */
export function BudgetNote({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const link = cn("inline-flex min-h-8 items-center font-semibold underline underline-offset-2", tone === "dark" ? "text-white" : "text-petrol-600");
  return (
    <p className={cn("text-xs leading-relaxed", tone === "dark" ? "text-slate-300" : "text-charcoal-600", className)}>
      Budget 2026 ({formatDate(budget2026.date)}) cancelled the rises planned for early 2027. {fuelDutyCurrent.value}p is law until{" "}
      {formatDate(fuelDutyCurrent.end!)}. The rise to {fuelDutyJuly2027.value}p from {formatDate(fuelDutyJuly2027.start)} has been announced
      {fuelDutyJuly2027.status === "law" ? " and passed into law." : " but is not yet law."} Sources:{" "}
      <a href={fuelDutyCurrent.sourceUrl} target="_blank" rel="noopener noreferrer" className={link}>
        SI 2026/1299<span className="sr-only"> (opens in a new tab)</span>
      </a>
      ,{" "}
      <a href={budget2026.sourceUrl} target="_blank" rel="noopener noreferrer" className={link}>
        HMRC Annex A<span className="sr-only"> (opens in a new tab)</span>
      </a>
      . Checked {formatDate(budget2026.checked)}.
    </p>
  );
}
