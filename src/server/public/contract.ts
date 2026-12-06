import type { Result } from "@/lib/errors";
import type {
  Agency,
  HomeSections,
  InquiryReceipt,
  LegalText,
  PropertyCard,
  PropertyDetail,
  SearchFacets,
  SearchFilters,
  SearchResult,
  SearchSort,
} from "./schemas";

export type SubmitInquiryInput = {
  agencyId: string;
  propertyId: string;
  kind: "information" | "visit_request";
  name: string;
  /** E.164, déjà normalisé par le schéma du formulaire. */
  phone: string;
  email: string | null;
  message: string | null;
  /** AAAA-MM-JJ, pour une demande de visite seulement. */
  preferredDate: string | null;
  preferredPeriod: "morning" | "afternoon" | "any" | null;
  /** SHA-256 de l'IP salé avec IP_HASH_SALT (security.md §Public Access). */
  ipHash: string;
};

export type TrackKind = "view" | "inquiry" | "whatsapp_click";

/** Lecture publique : une fonction par fonction de `public_api` (E.9). Mock et Supabase la respectent. */
export type PublicSource = {
  getAgencyByHost(host: string): Promise<Agency | null>;
  searchProperties(
    agencyId: string,
    filters: SearchFilters,
    sort: SearchSort,
    page: number,
  ): Promise<SearchResult>;
  getProperty(agencyId: string, reference: string): Promise<PropertyDetail | null>;
  getSimilarProperties(agencyId: string, propertyId: string): Promise<PropertyCard[]>;
  getHomeSections(agencyId: string): Promise<HomeSections>;
  getSearchFacets(agencyId: string): Promise<SearchFacets | null>;
  getLegalText(agencyId: string, kind: LegalText["kind"]): Promise<LegalText | null>;
  submitInquiry(input: SubmitInquiryInput): Promise<Result<InquiryReceipt>>;
  track(agencyId: string, propertyId: string, kind: TrackKind, ipHash: string): Promise<boolean>;
};
