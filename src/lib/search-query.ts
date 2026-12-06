import { z } from "zod";
import { SEARCH_SORTS } from "@/server/public/schemas";
import type { SearchQuery } from "./routes";

// Les filtres de recherche vivent dans l'URL (PUB-02) : ce schéma lit une URL quelconque, ignore ce
// qu'il ne comprend pas et ne plante jamais (une adresse modifiée à la main donne la page par défaut).
const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_PRICE = 999_999_999_999;

const id = z.string().regex(ID_PATTERN).optional().catch(undefined);
const amount = z.coerce.number().int().min(0).max(MAX_PRICE).optional().catch(undefined);

const querySchema = z.object({
  transaction: z.enum(["rent", "sale"]).optional().catch(undefined),
  type: id,
  city: id,
  neighborhood: id,
  price_min: amount,
  price_max: amount,
  sort: z.enum(SEARCH_SORTS).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).optional().catch(undefined),
});

type RawParams = Record<string, string | string[] | undefined>;

export function parseSearchQuery(raw: RawParams): SearchQuery {
  const flat = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
  const parsed = querySchema.parse(flat);
  return Object.fromEntries(
    Object.entries(parsed).filter(([, value]) => value !== undefined),
  ) as SearchQuery;
}
