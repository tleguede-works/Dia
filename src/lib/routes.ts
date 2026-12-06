// Routes du site public d'une agence : une fonction par route, aucune chaîne construite au point
// d'appel (architecture.md §Centralized Concerns). Les filtres vivent dans l'URL (PUB-02).
import type { SearchFilters, SearchSort } from "@/server/public";

export const siteRoutes = {
  home: () => "/",
  search: (query?: SearchQuery) => withQuery("/biens", query),
  property: (reference: string, slug: string) => `/biens/${reference}/${slug}`,
  gallery: (reference: string, slug: string) => `/biens/${reference}/${slug}/photos`,
  question: (reference: string, slug: string) => `/biens/${reference}/${slug}/question`,
  visit: (reference: string, slug: string) => `/biens/${reference}/${slug}/visite`,
  questionSent: (reference: string, slug: string) => `/biens/${reference}/${slug}/question/envoyee`,
  visitSent: (reference: string, slug: string) => `/biens/${reference}/${slug}/visite/envoyee`,
  contact: () => "/contact",
  legal: (kind: LegalSlug) => `/${LEGAL_PATHS[kind]}`,
} as const;

export type LegalSlug = "legal_notice" | "privacy" | "terms";
const LEGAL_PATHS: Record<LegalSlug, string> = {
  legal_notice: "mentions-legales",
  privacy: "confidentialite",
  terms: "conditions",
};

export type SearchQuery = Pick<
  SearchFilters,
  "transaction" | "type" | "city" | "neighborhood" | "price_min" | "price_max"
> & { sort?: SearchSort; page?: number };

function withQuery(path: string, query: SearchQuery = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "" && !(key === "page" && value === 1)) {
      params.set(key, String(value));
    }
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}
