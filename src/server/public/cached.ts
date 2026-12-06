import { cacheLife, cacheTag } from "next/cache";
import { normalizeHost } from "@/lib/host";
import type { Agency } from "./schemas";
import { publicApi } from "./source";

// Lectures mises en cache par agence (data-and-state.md §Caching) : `revalidateTag("agency:<id>")`
// ou `revalidateTag("host:<hôte>")` après un changement de bien publié, de marque ou de textes.
export async function getAgencyByHost(rawHost: string): Promise<Agency | null> {
  return readAgencyByHost(normalizeHost(decodeURIComponent(rawHost)));
}

async function readAgencyByHost(host: string): Promise<Agency | null> {
  "use cache";
  cacheTag(`host:${host}`);
  cacheLife("hours");
  return publicApi.getAgencyByHost(host);
}

export async function getHomeSections(agencyId: string) {
  "use cache";
  cacheTag(`agency:${agencyId}`);
  cacheLife("minutes");
  return publicApi.getHomeSections(agencyId);
}

export async function getSearchFacets(agencyId: string) {
  "use cache";
  cacheTag(`agency:${agencyId}`);
  cacheLife("minutes");
  return publicApi.getSearchFacets(agencyId);
}

export async function getProperty(agencyId: string, reference: string) {
  "use cache";
  cacheTag(`agency:${agencyId}`);
  cacheLife("minutes");
  return publicApi.getProperty(agencyId, reference);
}

export async function getSimilarProperties(agencyId: string, propertyId: string) {
  "use cache";
  cacheTag(`agency:${agencyId}`);
  cacheLife("minutes");
  return publicApi.getSimilarProperties(agencyId, propertyId);
}

export async function getLegalText(agencyId: string, kind: "legal_notice" | "privacy" | "terms") {
  "use cache";
  cacheTag(`agency:${agencyId}`);
  cacheLife("hours");
  return publicApi.getLegalText(agencyId, kind);
}
