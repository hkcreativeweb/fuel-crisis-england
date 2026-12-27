export const siteConfig = {
  brandShort: "FCE",
  name: "Fuel Crisis England",
  fullBrand: "FCE: Fuel Crisis England",
  tagline: "Save Fuel. Save Money. Follow The Money. Demand Accountability.",
  description:
    "Fuel Crisis England provides practical ways to save fuel and money, explains fuel prices and taxation, follows energy-company profits and helps people make their voices heard lawfully.",
  supportingStatement:
    "Fuel Crisis England is an independent public-interest information and accountability platform focused on fuel prices, fuel taxation, energy-company profits, household costs and the wider impact of the fuel crisis.",
  url: "https://www.fuelcrisisengland.co.uk",
  locale: "en-GB",
  /** The owner's promise: protest details are announced once the petition reaches this many e-signatures. */
  protestAnnouncement: "We plan a peaceful protest. It will be announced after the petition reaches 100 e-signatures.",
  petitionTarget: null as number | null, // hidden until the owner decides on a figure
  hashtag: "#FuelCrisisEngland",
  shortHashtag: "#FCE",
  independence: {
    full: "Fuel Crisis England is an independent initiative and is not affiliated with, funded by, endorsed by, or acting on behalf of any government body, political party, company or other organisation.",
    short: "Fuel Crisis England is an independent initiative and is not affiliated with any government body, political party, company or other organisation.",
    badge: "Fuel Crisis England is independent and unaffiliated with government, political parties, companies or other organisations.",
  },
  /** A sister campaign by the same organiser. Shown as a plain link, not as an endorsement. */
  otherCampaign: {
    name: "Defund the BBC",
    url: "https://defundthebbc.co.uk/",
    description: "An independent public campaign about compulsory BBC funding and the proposed £150 media licence.",
  },
  contact: {
    phoneDisplay: "07943 137238",
    phoneHref: "tel:07943137238",
    email: "contact.fuelcrisisengland@gmail.com",
  },
} as const;

/** Prominent top-level links (News), shown beside the topic menus in the header and in the footer. */
export const primaryNavLinks = [
  { label: "News", href: "/news" },
] as const;

export type NavItem = {
  label: string;
  href: string;
  description?: string;
  /** Optional sub-heading inside a long menu (set automatically for the merged Fuel Prices menu). */
  group?: string;
};

/** A short top-level label ("Prices", "Why?") with a dropdown of the actual pages/sections it covers. */
export type NavCategory = {
  label: string;
  /** Where the top-level word itself links/navigates to (also used for active-state matching). */
  href: string;
  items: NavItem[];
  /** Which edge the dropdown panel lines up with; right-hand menus open towards the left. */
  align?: "left" | "right";
};

/**
 * The main navigation: six topic categories, each opening a short list of
 * the pages and page sections underneath. Every destination appears once.
 * The FCE logo links to the homepage, so there is no separate "Home" item.
 * `align: "right"` opens a dropdown towards the left, for the last items in
 * the bar, so the panel never runs off the right edge of the screen.
 */
export const navCategories: (NavCategory & { align?: "left" | "right" })[] = [
  {
    label: "Prices",
    href: "/latest-fuel-prices",
    items: [
      { label: "Latest Fuel Prices", href: "/latest-fuel-prices", description: "This week's UK prices, tax rates and what changed" },
      { label: "Fuel Prices", href: "/fuel-prices", description: "UK averages, a 12-month chart and a data download" },
      { label: "Fuel Prices Through Time", href: "/fuel-prices-through-time", description: "Prices, wages and tax compared year by year" },
      { label: "Europe Compared", href: "/europe-compared", description: "UK prices and taxes against the 27 EU countries" },
    ],
  },
  {
    label: "Why fuel costs so much",
    href: "/why-is-fuel-expensive",
    items: [
      { label: "Why Is Fuel So Expensive?", href: "/why-is-fuel-expensive", description: "Each part of the pump price, from crude oil to VAT" },
      { label: "Why Fuel Prices Change", href: "/why-prices-rising", description: "What has happened to prices, and the factors behind them" },
      { label: "Follow One Litre", href: "/why-is-fuel-expensive#one-litre", description: "The journey of a litre, stage by stage" },
      { label: "Crude Oil & Refining", href: "/why-is-fuel-expensive#refining", description: "Why crude oil isn't the same as petrol" },
      { label: "Wholesale vs Pump Prices", href: "/why-is-fuel-expensive#falls-slower", description: "Do pump prices rise faster than they fall?" },
      { label: "Competition & Retail Margins", href: "/why-is-fuel-expensive#competition", description: "What the CMA's monitoring shows" },
    ],
  },
  {
    label: "Money",
    href: "/follow-the-money",
    items: [
      { label: "Follow the Money", href: "/follow-the-money", description: "Where the money from fuel sales goes" },
      { label: "Where Does Your £50 Go?", href: "/follow-the-money#signature", description: "One fuel purchase, split into its parts" },
      { label: "Company Data", href: "/follow-the-money#corporate-profits", description: "Reported results for major energy companies" },
      { label: "Government Fuel-Tax Revenue", href: "/follow-the-money#government-collects", description: "Fuel Duty and VAT receipts, from HMRC" },
      { label: "Fuel Duty & VAT", href: "/fuel-duty-and-tax", description: "The two taxes on every litre, and their history" },
    ],
  },
  {
    label: "Impact",
    href: "/cost-of-living",
    items: [
      { label: "Cost-of-Living Impact", href: "/cost-of-living", description: "How fuel costs affect different households and work" },
      { label: "What £20 Buys", href: "/fuel-prices-through-time#what-20-buys", description: "The same £20 at the pump in different years" },
      { label: "One Hour of Work", href: "/fuel-prices-through-time#wage-vs-pump", description: "Litres of fuel from an hour's minimum wage" },
      { label: "100-Mile Journey", href: "/why-is-fuel-expensive#tools", description: "What a 100-mile trip costs at today's price" },
    ],
  },
  {
    label: "Save money",
    href: "/save-fuel-money",
    align: "right",
    items: [
      { label: "Save Fuel & Money", href: "/save-fuel-money", description: "Driving, maintenance and buying tips, with the evidence" },
      { label: "Fuel Cost Calculator", href: "/cost-of-living#calculator", description: "Your weekly, monthly and yearly fuel cost" },
      { label: "Fuel vs Electric", href: "/fuel-vs-electric", description: "Compare running costs using your own numbers" },
    ],
  },
  {
    label: "Take part",
    href: "/have-your-say",
    align: "right",
    items: [
      { label: "Take Action", href: "/take-action", description: "Fuel news, contact your MP and register your interest" },
      { label: "Have Your Say", href: "/have-your-say", description: "Read and post moderated comments" },
      { label: "Petition", href: "/petition", description: "Sign FCE's petition and share your experience" },
      { label: "Ask Your MP", href: "/ask-your-mp", description: "Draft a message to your MP using official figures" },
      { label: "Our Demands (campaign)", href: "/our-demands", description: "FCE campaign proposals on fuel affordability and policy" },
      { label: "Government Accountability", href: "/government-accountability", description: "How to ask for evidence and follow up" },
      { label: "Make a Change", href: "/make-a-change", description: "Lawful, peaceful ways to take part" },
    ],
  },
];

const categoryNamed = (label: string) => {
  const c = navCategories.find((x) => x.label === label);
  if (!c) throw new Error("Unknown nav category: " + label);
  return c;
};

/** All data and explainer pages, grouped, under the single "Fuel Prices" menu. */
const fuelPricesMenu: NavCategory = {
  label: "Fuel Prices",
  href: "/latest-fuel-prices",
  items: [
    ["Prices", "Prices & data"],
    ["Why fuel costs so much", "Why prices are what they are"],
    ["Money", "Follow the money"],
    ["Impact", "Who feels the cost"],
    ["Save money", "Save money"],
  ].flatMap(([label, group]) => categoryNamed(label).items.map((item) => ({ ...item, group }))),
};

const takeActionMenu: NavCategory = {
  label: "Take Action",
  href: "/take-action",
  align: "right",
  items: [
    { label: "Take Action overview", href: "/take-action", description: "Understand the issue and the ways to take part" },
    ...categoryNamed("Take part").items.filter((item) => item.href !== "/take-action"),
  ],
};

export type HeaderEntry = { type: "link"; label: string; href: string } | { type: "menu"; category: NavCategory };

/** The header's six entries, in order. The logo also links home. Everything else stays reachable through the two menus and the footer. */
export const headerNav: HeaderEntry[] = [
  { type: "link", label: "Home", href: "/" },
  { type: "menu", category: fuelPricesMenu },
  { type: "link", label: "News", href: "/news" },
  { type: "menu", category: takeActionMenu },
  { type: "link", label: "About", href: "/about" },
  { type: "link", label: "Contact", href: "/contact" },
];

/** Site-wide reference pages: shown in the mobile menu and the footer rather than the main bar. */
export const utilityNav: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "Sources & methodology", href: "/sources" },
  { label: "Resources & claim checker", href: "/resources" },
  { label: "Contact", href: "/contact" },
];
