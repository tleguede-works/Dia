import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { fail, ok, type AppError } from "@/lib/errors";
import { createAdminClient } from "@/server/admin/client";
import type { PublicSource } from "./contract";
import {
  agencySchema,
  facetsSchema,
  homeSectionsSchema,
  inquiryReceiptSchema,
  legalTextSchema,
  propertyCardSchema,
  propertyDetailSchema,
  searchResultSchema,
} from "./schemas";

// Lectures : clé publiable, schéma public_api seulement. Écritures (submit_inquiry, track) : rôle
// serveur, après vérification Turnstile (E.9). Chaque réponse jsonb est validée par zod.
let reader: ReturnType<typeof createReader> | undefined;

function createReader() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { db: { schema: "public_api" }, auth: { persistSession: false } },
  );
}

const writer = () => createAdminClient().schema("public_api");

// Codes levés par private.fail dans la base → erreur normalisée.
const CODE_ERRORS: Record<string, AppError> = {
  agency_not_found: { kind: "notFound" },
  property_not_found: { kind: "notFound" },
  rate_limited: { kind: "rateLimited" },
  visit_not_offered: { kind: "conflict" },
  property_reserved: { kind: "conflict" },
  name_invalid: { kind: "validation", fields: { name: "invalid" } },
  phone_invalid: { kind: "validation", fields: { phone: "invalid" } },
  email_invalid: { kind: "validation", fields: { email: "invalid" } },
  message_too_long: { kind: "validation", fields: { message: "tooLong" } },
  preferred_date_invalid: { kind: "validation", fields: { preferredDate: "invalid" } },
};

function unwrap<T>(
  schema: z.ZodType<T>,
  fn: string,
  data: unknown,
  error: { message: string } | null,
): T {
  // Le message de la base est un diagnostic : il ne va jamais à l'écran (errors-and-loading-states.md).
  if (error) throw new Error(`public_api.${fn} a échoué`);
  return schema.parse(data);
}

const nullable = <T>(schema: z.ZodType<T>) => schema.nullable();

export const supabaseSource: PublicSource = {
  async getAgencyByHost(host) {
    reader ??= createReader();
    const { data, error } = await reader.rpc("get_agency_by_host", { p_host: host });
    return unwrap(nullable(agencySchema), "get_agency_by_host", data, error);
  },
  async searchProperties(agencyId, filters, sort, page) {
    reader ??= createReader();
    const { data, error } = await reader.rpc("search_properties", {
      p_agency: agencyId,
      p_filters: filters,
      p_sort: sort,
      p_page: page,
    });
    return unwrap(searchResultSchema, "search_properties", data, error);
  },
  async getProperty(agencyId, reference) {
    reader ??= createReader();
    const { data, error } = await reader.rpc("get_property", {
      p_agency: agencyId,
      p_reference: reference,
    });
    return unwrap(nullable(propertyDetailSchema), "get_property", data, error);
  },
  async getSimilarProperties(agencyId, propertyId) {
    reader ??= createReader();
    const { data, error } = await reader.rpc("get_similar_properties", {
      p_agency: agencyId,
      p_property_id: propertyId,
    });
    return unwrap(z.array(propertyCardSchema), "get_similar_properties", data, error);
  },
  async getHomeSections(agencyId) {
    reader ??= createReader();
    const { data, error } = await reader.rpc("get_home_sections", { p_agency: agencyId });
    return unwrap(homeSectionsSchema, "get_home_sections", data, error);
  },
  async getSearchFacets(agencyId) {
    reader ??= createReader();
    const { data, error } = await reader.rpc("get_search_facets", { p_agency: agencyId });
    return unwrap(nullable(facetsSchema), "get_search_facets", data, error);
  },
  async getLegalText(agencyId, kind) {
    reader ??= createReader();
    const { data, error } = await reader.rpc("get_legal_text", {
      p_agency: agencyId,
      p_kind: kind,
    });
    return unwrap(nullable(legalTextSchema), "get_legal_text", data, error);
  },
  async submitInquiry(input) {
    const { data, error } = await writer().rpc("submit_inquiry", {
      p_agency: input.agencyId,
      p_property_id: input.propertyId,
      p_kind: input.kind,
      p_name: input.name,
      p_phone: input.phone,
      p_email: input.email as string,
      p_message: input.message as string,
      p_preferred_date: input.preferredDate as string,
      p_preferred_period: input.preferredPeriod as "any",
      p_ip_hash: input.ipHash,
    });
    if (error) return fail(CODE_ERRORS[error.message] ?? { kind: "unknown" });
    return ok(inquiryReceiptSchema.parse(data));
  },
  async track(agencyId, propertyId, kind, ipHash) {
    const { data, error } = await writer().rpc("track", {
      p_agency: agencyId,
      p_property_id: propertyId,
      p_kind: kind,
      p_ip_hash: ipHash,
    });
    // Un compteur ne bloque jamais l'affichage : un échec est silencieux côté visiteur.
    return error ? false : data === true;
  },
};
