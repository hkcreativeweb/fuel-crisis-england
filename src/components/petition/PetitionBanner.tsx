import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/site-config";
import { PetitionCountLine } from "@/components/petition/PetitionCountLine";

/** A clickable "sign the petition" banner. It links to the sign-up form on /petition. */
const variants = {
  sign: {
    src: "/images/banner-sign-the-petition.webp",
    width: 1536,
    height: 838,
    maxW: "max-w-3xl",
    alt: "Fuel Crisis England: sign the petition. Add your voice on fuel affordability. 25,000 signature target. fuelcrisisengland.co.uk. An independent campaign; this is not an official UK Parliament petition.",
  },
  voice: {
    src: "/images/banner-add-your-voice.webp",
    width: 1536,
    height: 838,
    maxW: "max-w-3xl",
    alt: "Add your voice. Share how fuel costs affect you and sign the Fuel Crisis England petition. Three people hold a banner reading Fuel is unaffordable. 25,000 signature target. fuelcrisisengland.co.uk.",
  },
  cost: {
    src: "/images/banner-cost-of-living.webp",
    width: 1536,
    height: 838,
    maxW: "max-w-3xl",
    alt: "Fuel affordability is a cost-of-living issue. See the figures, check the sources and share your experience. fuelcrisisengland.co.uk. Independent and evidence-led, not affiliated with any political party.",
  },
  demand: {
    src: "/images/demand-affordability.webp",
    width: 501,
    height: 254,
    maxW: "max-w-xl",
    alt: "Demand fuel affordability. Four people hold a banner reading Fuel Crisis England: a public concern, beside a petrol pump. Sign, share, speak up. Target: 25,000 signatures.",
  },
  crowd: {
    src: "/images/petition-crowd.webp",
    width: 1024,
    height: 559,
    maxW: "max-w-3xl",
    alt: "A large crowd gathered outside a building beside a board reading Fuel Crisis England, sign the petition, with a 25,000 signatures target. People hold signs including: Fuel is unaffordable; Heating or driving?; Fair fuel prices now; Share your experience, add your voice.",
    note: "Illustration, not a photograph of a real event.",
  },
  hall: {
    src: "/images/petition-hall.webp",
    width: 1024,
    height: 559,
    maxW: "max-w-3xl",
    alt: "People gathered in a community hall around a Fuel Crisis England banner reading sign the petition, with a 25,000 signatures target. They hold signs including: Fuel is unaffordable; Heating or driving?; Community crisis, no support; Share your experience, add your voice. Two people sign a form at a table.",
    note: "Illustration, not a photograph of a real event.",
  },
} as const;

export function PetitionBanner({
  tone = "white",
  variant = "sign",
  showCount = true,
}: {
  tone?: "white" | "slate";
  variant?: keyof typeof variants;
  /** Hide the count on pages that already show the full petition counter. */
  showCount?: boolean;
}) {
  const v = variants[siteConfig.petitionTarget === null ? "cost" : variant];
  return (
    <section aria-label="Sign the FCE petition" className={`border-t border-slate-200 py-8 sm:py-12 ${tone === "slate" ? "bg-slate-50" : "bg-white"}`}>
      <Container>
        <Link
          href="/petition#sign-petition"
          className={`mx-auto block ${v.maxW} overflow-hidden rounded-lg border border-slate-200 shadow-md transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-petrol-500`}
        >
          <Image
            src={v.src}
            alt={v.alt}
            width={v.width}
            height={v.height}
            sizes="(min-width: 768px) 768px, 100vw"
            className="h-auto w-full"
          />
        </Link>
        {showCount ? <PetitionCountLine className={`mx-auto mt-3 ${v.maxW}`} /> : null}
        <p className={`mx-auto mt-2 ${v.maxW} text-xs text-charcoal-600`}>
          {"note" in v ? `${v.note} ` : ""}Tap the image to sign. This is Fuel Crisis England&apos;s own petition, not an official UK Parliament petition.
        </p>
      </Container>
    </section>
  );
}
