// Identifiants et références des données de démonstration, communs au site public et au back-office.
import { FEATURES, NEIGHBORHOODS, TYPES } from "@/server/public/fixtures-catalog";
import { PROPERTIES, type RawProperty } from "@/server/public/fixtures-properties";

export const REF_PREFIX: Record<string, string> = {
  "00000000-0000-4000-8000-0000000000a1": "DHA",
  "00000000-0000-4000-8000-0000000000b2": "DFO",
};

export const pad = (n: number, size: number) => String(n).padStart(size, "0");
export const propertyId = (p: RawProperty) => `00000000-0000-4000-8000-0000000001${pad(p.n, 2)}`;
export const nbId = (slug: string) =>
  `00000000-0000-4000-8000-0000000002${pad(idx(NEIGHBORHOODS, slug), 2)}`;
export const typeId = (key: string) =>
  `00000000-0000-4000-8000-0000000003${pad(idx(TYPES, key), 2)}`;
export const featureId = (key: string) =>
  `00000000-0000-4000-8000-0000000004${pad(idx(FEATURES, key), 2)}`;

function idx(list: ReadonlyArray<readonly [string, ...unknown[]]>, key: string): number {
  return list.findIndex((row) => row[0] === key) + 1;
}

export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function reference(p: RawProperty): string {
  const rank = PROPERTIES.filter((q) => q.agency === p.agency && q.n <= p.n).length;
  return `${REF_PREFIX[p.agency]}-${pad(rank, 4)}`;
}
