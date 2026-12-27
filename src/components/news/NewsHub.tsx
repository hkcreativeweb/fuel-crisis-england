"use client";

import { useState } from "react";
import { NewsCard, type NewsCardArticle } from "@/components/news/NewsCard";
import { PhotoCredit } from "@/components/ui/PhotoCredit";
import { imageCredits } from "@/lib/data/image-credits";

type Article = NewsCardArticle;


const PAGE = 8;

/** Illustrative photos, decorative and never claiming to show the story itself. Each is used at most once on the page. */
const PHOTOS = ["forecourt-asda", "forecourt-wentworth", "forecourt-close", "hero-petrol-station", "refinery", "motorway-traffic", "rural-lane", "commute-traffic"];

function assignImages(visible: { url: string }[]) {
  return new Map(visible.slice(0, PHOTOS.length).map((a, i) => [a.url, imageCredits[PHOTOS[i]]]));
}

function LoadMore({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-5 min-h-11 w-full rounded-md border border-slate-300 bg-white px-5 text-sm font-semibold text-navy-900 hover:border-navy-900 sm:w-auto">
      Load More
    </button>
  );
}

export function NewsHub({ articles }: { articles: Article[] }) {
  const [publisher, setPublisher] = useState("All publishers");
  const [limit, setLimit] = useState(PAGE);

  const publishers = [...new Set(articles.map((a) => a.publisher))].sort();
  const matches = articles.filter((a) => publisher === "All publishers" || a.publisher === publisher);
  const visible = matches.slice(0, limit);
  const images = assignImages(visible);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="news-publisher" className="text-xs font-bold uppercase tracking-wide text-charcoal-600">
          Publisher
        </label>
        <select
          id="news-publisher"
          value={publisher}
          onChange={(e) => {
            setPublisher(e.target.value);
            setLimit(PAGE);
          }}
          className="min-h-11 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-navy-900 focus:border-petrol-500 focus:outline-none"
        >
          {["All publishers", ...publishers].map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <span className="text-xs text-charcoal-600" aria-live="polite">
          {matches.length} {matches.length === 1 ? "article" : "articles"}
        </span>
      </div>

      <h2 className="sr-only">Latest fuel news</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {visible.map((a, i) => (
          <li key={a.url} className={i === 0 ? "sm:col-span-2" : undefined}>
            <NewsCard article={{ ...a, category: "Fuel" }} image={images.get(a.url)} lead={i === 0} />
          </li>
        ))}
      </ul>
      {matches.length > limit ? <LoadMore onClick={() => setLimit((n) => n + PAGE)} /> : null}

      <details className="mt-10 border-t border-slate-200 pt-4">
        <summary className="min-h-11 cursor-pointer text-[11px] font-semibold uppercase tracking-wide text-charcoal-700">Photo credits and licences</summary>
        <p className="mt-1 text-xs text-charcoal-600">The photos on these cards are illustrative and do not show the stories themselves.</p>
        <div className="mt-2 space-y-0.5">
          {PHOTOS.map((id) => (
            <PhotoCredit key={id} credit={imageCredits[id]} tone="light" />
          ))}
        </div>
      </details>
    </div>
  );
}
