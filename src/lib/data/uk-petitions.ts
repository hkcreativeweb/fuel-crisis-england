/**
 * Open petitions about road fuel, read from the official UK Parliament petitions
 * service. Nothing is typed in by hand, so closed petitions drop off by themselves.
 * No imports, so tests can load this file directly.
 */
export type UkPetition = {
  id: string;
  title: string;
  url: string;
  signatureCount: number;
  closingDateIso: string;
};

export const UK_PETITIONS_SEARCH = "https://petition.parliament.uk/petitions?q=fuel&state=open";
const ROAD_FUEL = /fuel duty|petrol|diesel|road fuel|(vat|tax) on fuel|fuel prices/i;

type ApiPetition = { id: number; attributes?: { action?: string; state?: string; signature_count?: number; opened_at?: string | null } };

/** Petitions stay open for six months from the day they are published (petition.parliament.uk/help). */
function sixMonthsAfter(iso: string): string {
  const d = new Date(iso);
  d.setUTCMonth(d.getUTCMonth() + 6);
  return d.toISOString().slice(0, 10);
}

/** Open road-fuel petitions, most signed first. */
export function parsePetitions(data: ApiPetition[], today: string): UkPetition[] {
  return data
    .flatMap(({ id, attributes: a }) =>
      a?.state === "open" && a.action && a.opened_at && ROAD_FUEL.test(a.action)
        ? [{ id: String(id), title: a.action, url: `https://petition.parliament.uk/petitions/${id}`, signatureCount: a.signature_count ?? 0, closingDateIso: sixMonthsAfter(a.opened_at) }]
        : []
    )
    .filter((p) => p.closingDateIso >= today)
    .sort((a, b) => b.signatureCount - a.signatureCount)
    .slice(0, 6);
}

/** Null when the official service can't be read, so the page can say so. */
export async function getUkFuelPetitions(): Promise<UkPetition[] | null> {
  try {
    const res = await fetch("https://petition.parliament.uk/petitions.json?state=open&q=fuel", { next: { revalidate: 60 * 60 * 6 } } as RequestInit);
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: ApiPetition[] };
    return body.data ? parsePetitions(body.data, new Date().toISOString().slice(0, 10)) : null;
  } catch {
    return null;
  }
}
