import "server-only";
import type { PublicSource } from "./contract";
import { mockSource } from "./mock";
import { supabaseSource } from "./supabase";

// Lecture publique typée sur public_api (data-and-state.md §The Mandatory Access Shape).
// DIA_DATA_SOURCE n'est lu qu'ici ; passer de `mock` à `supabase` ne change aucun écran.
export const publicApi: PublicSource =
  process.env.DIA_DATA_SOURCE === "supabase" ? supabaseSource : mockSource;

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
