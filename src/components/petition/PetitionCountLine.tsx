"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { formatNumber } from "@/lib/utils";

/**
 * A compact signature count, with a progress bar when a target is set. The count comes from the same
 * Redis counter as the petition page, fetched when the page loads so it stays live on cached pages.
 * Nothing is shown until a real figure arrives: never an estimate.
 */
export function PetitionCountLine({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const [count, setCount] = useState<number | null>(null);
  const target = siteConfig.petitionTarget;

  useEffect(() => {
    let cancelled = false;
    fetch("/api/petition", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count: number | null } | null) => {
        if (!cancelled && data && typeof data.count === "number") setCount(data.count);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const progress = count === null || target === null ? 0 : Math.min(100, (count / target) * 100);

  return (
    <div className={className} aria-live="polite">
      {count === null ? (
        <p className="min-h-5 text-sm font-semibold text-charcoal-700">&nbsp;</p>
      ) : (
        <>
          <p className={"text-sm font-semibold " + (tone === "dark" ? "text-white" : "text-navy-900")}>
            <span className="tabular-nums">{formatNumber(count)}</span>
            {target === null ? (count === 1 ? " signature" : " signatures") : ` of ${formatNumber(target)} signed`}
          </p>
          {target === null ? null : <div
            className={"mt-1.5 h-1.5 w-full overflow-hidden rounded-full " + (tone === "dark" ? "bg-white/20" : "bg-slate-200")}
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Petition progress toward target"
          >
            <div className="h-full rounded-full bg-petrol-500" style={{ width: `${progress}%` }} />
          </div>}
        </>
      )}
    </div>
  );
}
