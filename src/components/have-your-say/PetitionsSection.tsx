import { getUkFuelPetitions, UK_PETITIONS_SEARCH } from "@/lib/data/uk-petitions";
import { PetitionCard } from "@/components/have-your-say/PetitionCard";

/** Fuel Crisis England has no affiliation with Parliament and does not collect signatures for it. Signing happens on the official site. */
export async function PetitionsSection({
  title = "UK Parliament Petitions",
  intro = "Support or view current petitions relating to fuel prices and taxation. Signing takes place directly on the official UK Parliament website.",
  headingLevel: Heading = "h3",
}: {
  title?: string;
  intro?: string;
  headingLevel?: "h2" | "h3";
} = {}) {
  const petitions = await getUkFuelPetitions();

  return (
    <div>
      <Heading className="text-xl font-extrabold text-navy-900 sm:text-2xl">{title}</Heading>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal-700 sm:text-base">{intro}</p>

      {petitions?.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {petitions.map((petition) => (
            <PetitionCard key={petition.id} petition={petition} />
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-charcoal-700">{petitions ? "No open petitions about road fuel were found." : "The official petitions service can't be read just now."}</p>
      )}

      <p className="mt-4 text-xs text-charcoal-600">
        Open petitions whose titles mention road fuel, most signed first, read from petition.parliament.uk every few hours. Listing one is not an endorsement.{" "}
        <a href={UK_PETITIONS_SEARCH} target="_blank" rel="noopener noreferrer" className="font-semibold text-petrol-600 underline underline-offset-2">
          Search all open petitions
        </a>
        . Fuel Crisis England is not affiliated with or endorsed by the UK Parliament.
      </p>
    </div>
  );
}
