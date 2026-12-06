import "server-only";

// Lecture publique typée sur public_api : types et lectures mises en cache par agence.
export { publicApi } from "./source";
export type { PublicSource, SubmitInquiryInput, TrackKind } from "./contract";
export type {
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
export { SEARCH_SORTS } from "./schemas";
export {
  getAgencyByHost,
  getHomeSections,
  getLegalText,
  getProperty,
  getSearchFacets,
  getSimilarProperties,
} from "./cached";
