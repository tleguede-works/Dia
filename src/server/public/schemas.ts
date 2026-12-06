import { z } from "zod";

// Formes des réponses jsonb de public_api (E.9). La base ne type pas le jsonb : ces schémas sont
// la frontière de confiance, appliquée aux deux sources (mock et supabase).

const idName = z.object({ id: z.string(), name: z.string(), slug: z.string() });

export const mediaVariantsSchema = z.object({
  list: z.string(),
  detail: z.string(),
  og: z.string(),
});

export const agencySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  logo_path: z.string().nullable(),
  primary_color: z.string().nullable(),
  secondary_color: z.string().nullable(),
  phone_e164: z.string(),
  whatsapp_e164: z.string(),
  email: z.string().nullable(),
  address: z.string().nullable(),
  opening_hours: z.string().nullable(),
  city: idName.nullable(),
  visit_booking_mode: z.enum(["contact_only", "on_request", "slots"]),
  default_visit_fee: z.number(),
  response_delay_hours: z.number(),
  timezone: z.string(),
  host_is_primary: z.boolean(),
  primary_hostname: z.string().nullable(),
});
export type Agency = z.infer<typeof agencySchema>;

export const propertyCardSchema = z.object({
  id: z.string(),
  reference: z.string(),
  slug: z.string(),
  title: z.string(),
  transaction: z.enum(["rent", "sale"]),
  price: z.number().nullable(),
  period: z.enum(["month", "year", "once"]).nullable(),
  price_monthly_equiv: z.number().nullable(),
  status: z.enum(["published", "reserved"]),
  published_at: z.string().nullable(),
  is_stale: z.boolean(),
  is_featured: z.boolean(),
  type: z
    .object({
      id: z.string(),
      name: z.string(),
      icon: z.string().nullable(),
      base_key: z.string().nullable(),
    })
    .nullable(),
  city: idName.nullable(),
  neighborhood: idName.nullable(),
  cover: z
    .object({ variants: mediaVariantsSchema, width: z.number(), height: z.number() })
    .nullable(),
  photo_count: z.number(),
  beds: z.number().nullable(),
  baths: z.number().nullable(),
  area: z.number().nullable(),
});
export type PropertyCard = z.infer<typeof propertyCardSchema>;

const photoSchema = z.object({
  id: z.string(),
  variants: mediaVariantsSchema,
  width: z.number(),
  height: z.number(),
  position: z.number(),
  is_cover: z.boolean(),
});

const featureSchema = z.object({
  feature_id: z.string(),
  name: z.string(),
  icon: z.string().nullable(),
  value_type: z.enum(["bool", "number", "text"]),
  unit: z.string().nullable(),
  category: z.enum(["interior", "exterior", "security", "documents"]),
  value: z.union([z.boolean(), z.number(), z.string()]).nullable(),
});

export const propertyDetailSchema = propertyCardSchema.extend({
  description: z.string().nullable(),
  advance_months: z.number().nullable(),
  deposit_months: z.number().nullable(),
  commission_kind: z.enum(["none", "months", "percent", "amount"]),
  commission_value: z.number().nullable(),
  commission_note: z.string().nullable(),
  visit_fee: z.number().nullable(),
  landmark_text: z.string().nullable(),
  photos: z.array(photoSchema),
  features: z.array(featureSchema),
});
export type PropertyDetail = z.infer<typeof propertyDetailSchema>;

export const searchResultSchema = z.object({
  items: z.array(propertyCardSchema),
  total: z.number(),
  page: z.number(),
  page_size: z.number(),
});
export type SearchResult = z.infer<typeof searchResultSchema>;

export const homeSectionsSchema = z.object({
  featured: z.array(propertyCardSchema),
  new: z.array(propertyCardSchema),
  rent: z.array(propertyCardSchema),
  sale: z.array(propertyCardSchema),
  land: z.array(propertyCardSchema),
});
export type HomeSections = z.infer<typeof homeSectionsSchema>;

export const facetsSchema = z.object({
  types: z.array(z.object({ id: z.string(), name: z.string(), icon: z.string().nullable() })),
  cities: z.array(idName),
  neighborhoods: z.array(idName.extend({ city_id: z.string() })),
  features: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      icon: z.string().nullable(),
      value_type: z.enum(["bool", "number", "text"]),
      unit: z.string().nullable(),
      category: z.enum(["interior", "exterior", "security", "documents"]),
    }),
  ),
});
export type SearchFacets = z.infer<typeof facetsSchema>;

export const legalTextSchema = z.object({
  kind: z.enum(["legal_notice", "privacy", "terms"]),
  body: z.string(),
  published_at: z.string().nullable(),
});
export type LegalText = z.infer<typeof legalTextSchema>;

export const inquiryReceiptSchema = z.object({
  inquiry_id: z.string(),
  response_delay_hours: z.number(),
});
export type InquiryReceipt = z.infer<typeof inquiryReceiptSchema>;

export const SEARCH_SORTS = ["recommended", "newest", "price_asc", "price_desc"] as const;
export type SearchSort = (typeof SEARCH_SORTS)[number];

/** Filtres de recherche (PUB-02) : même forme que le jsonb `p_filters`. */
export type SearchFilters = {
  transaction?: "rent" | "sale";
  type?: string;
  city?: string;
  neighborhood?: string;
  price_min?: number;
  price_max?: number;
  features?: Record<string, number | boolean>;
};
