"use client";

import { useState } from "react";

/** Plain share links: no third-party scripts or tracking. The link preview shows the latest dated price card. */
export function SharePrices({ text, url }: { text: string; url: string }) {
  const [status, setStatus] = useState("");
  const t = encodeURIComponent(text);
  const u = encodeURIComponent(url);
  const links = [
    ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["X", `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
  ];
  const button = "inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-navy-900 hover:border-navy-900";

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setStatus("Copied.");
    } catch {
      setStatus(`Couldn't copy automatically. The link is ${url}`);
    }
  }

  return (
    <div>
      <p className="text-sm font-bold text-navy-900">Share this week&apos;s prices</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {links.map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={button}>
            {name}<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
        <button type="button" onClick={copy} className={button}>Copy</button>
      </div>
      <p role="status" className="mt-1 min-h-5 text-xs text-charcoal-700">{status}</p>
    </div>
  );
}
