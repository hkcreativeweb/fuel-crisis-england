import { EnlargeableImage } from "@/components/ui/EnlargeableImage";
import { siteConfig } from "@/lib/site-config";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { ContentTag } from "@/components/ui/ContentTag";
import { PetitionCountLine } from "@/components/petition/PetitionCountLine";

/** FCE's central campaign message, after the figures. Campaign opinion, labelled as such, with links to the facts behind it. */
export function CampaignMessage() {
  return (
    <section aria-labelledby="campaign-message" className="border-b border-slate-200 bg-white py-12 sm:py-16">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
          <div>
            <ContentTag type="campaign-commentary" />
            <h2 id="campaign-message" className="mt-3 border-l-[6px] border-petrol-400 pl-4 text-2xl font-extrabold leading-[1.15] tracking-tight text-navy-900 sm:pl-6 sm:text-4xl">
              Finding cheaper fuel is useful. <span className="text-[#c62828]">Making fuel affordable is the bigger challenge.</span>
            </h2>
            <div className="mt-6 max-w-2xl space-y-3 text-base leading-relaxed text-charcoal-700 sm:text-lg">
              <p>Finding a cheaper petrol station can help motorists save money. But it does not solve the wider fuel affordability problem.</p>
              <p>
                Fuel Crisis England believes the government must do more to address the costs facing motorists, families and businesses. Price-comparison tools help, but they cannot replace decisions on tax, policy and practical support.
              </p>
              <p>World oil prices, refining, distribution and retailer margins also affect what you pay, and government does not control all of them.</p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <LinkButton href="/petition#sign-petition" size="lg" className="min-h-12">
                Sign the petition
              </LinkButton>
              <LinkButton href="/our-demands" variant="secondary" size="lg" className="min-h-12">
                Read our demands <span aria-hidden="true">→</span>
              </LinkButton>
            </div>
            <PetitionCountLine className="mt-5 max-w-xs" />
            <p className="mt-2 text-sm font-semibold text-navy-900">{siteConfig.protestAnnouncement}</p>
          </div>

          <figure className="self-start rounded-lg border border-slate-200 p-4">
            <EnlargeableImage
              src="/images/bus-fare-cartoon.webp"
              alt="A cartoon character beside a petrol station price board showing £2.09 unleaded and £2.19 diesel, pointing at a bus and saying: Don't worry about petrol prices, it's now £2 to catch the bus."
              width={1024}
              height={940}
              sizes="160px"
              className="h-auto w-full rounded"
              buttonClassName="mx-auto block w-40"
            />
            <figcaption className="mt-3 text-xs leading-snug text-charcoal-700">
              <span className="font-bold text-navy-900">Editorial cartoon.</span> Satire, not a statement of fact; the prices in it are illustrative. Fuel Crisis England is independent and not affiliated with any political party.
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}
