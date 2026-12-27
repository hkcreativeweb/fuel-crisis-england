import { siteConfig } from "@/lib/site-config";
import { desnzWeeklySource } from "@/lib/data/desnz-weekly-prices";

/** Structured data for search engines: the site, and the official weekly price figures shown on the homepage. */
export function PriceDataJsonLd({ petrol, diesel, date }: { petrol: number; diesel: number; date: string }) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: siteConfig.fullBrand, url: siteConfig.url, inLanguage: "en-GB" },
      {
        "@type": "Dataset",
        name: "UK weekly average petrol and diesel prices",
        description: `UK average pump prices for the week commencing ${date}: petrol ${petrol.toFixed(1)}p a litre, diesel ${diesel.toFixed(1)}p a litre.`,
        dateModified: date,
        url: siteConfig.url,
        isBasedOn: desnzWeeklySource.url,
        license: "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/",
        creator: { "@type": "GovernmentOrganization", name: "Department for Energy Security and Net Zero" },
        variableMeasured: ["Petrol price, pence per litre", "Diesel price, pence per litre"],
      },
    ],
  };
  // Escaping "<" keeps any value from closing the script element.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
