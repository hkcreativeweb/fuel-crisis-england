const links = [
  { href: "#latest-prices", label: "Prices" },
  { href: "#price-history", label: "History" },
  { href: "#europe", label: "Europe" },
  { href: "#calculator", label: "Calculator" },
  { href: "#quiz", label: "Quiz" },
  { href: "#take-action", label: "Take action" },
];

/** Quick links so visitors on a long page can reach what they came for. Scrolls horizontally on phones. */
export function HomeJumpNav() {
  return (
    <nav aria-label="On this page" className="border-b border-slate-200 bg-white">
      <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-2 sm:px-6">
        {links.map((l) => (
          <li key={l.href} className="shrink-0">
            <a href={l.href} className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-4 text-sm font-semibold text-navy-800 hover:border-petrol-500 hover:text-petrol-600">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
