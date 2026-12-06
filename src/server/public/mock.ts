import { fail, ok } from "@/lib/errors";
import { DEFAULT_TIMEZONE, todayIn } from "@/lib/format/dates";
import type { PublicSource, SubmitInquiryInput } from "./contract";
import { AGENCIES, DAY_MS, daysAgo } from "@/server/public/fixtures-catalog";
import { featureId, nbId, propertyId, reference, typeId } from "@/lib/demo/ids";
import { PROPERTIES, type RawProperty } from "@/server/public/fixtures-properties";
import {
  CITY,
  FEATURES,
  NEIGHBORHOODS,
  TYPES,
  comparablePrice,
  isFeatured,
  isStale,
  isVisible,
  toCard,
  toDetail,
} from "./mock-build";
import type { PropertyCard, SearchFilters, SearchSort } from "./schemas";

const PAGE_SIZE = 20; // H.10
const SIMILAR_LIMIT = 4; // H.8
const PHONE_LIMIT = 5; // H.10 : par numéro et par heure
const IP_LIMIT = 20; // H.10 : par IP et par heure
const VISIT_HORIZON_DAYS = 30; // PUB-07

const visible = (agencyId: string) =>
  PROPERTIES.filter((p) => p.agency === agencyId && isVisible(p));

/** 1 mis en avant, 2 non périmé, 3 périmé (H.7). */
const group = (p: RawProperty) => (isFeatured(p) ? 1 : isStale(p) ? 3 : 2);
const published = (p: RawProperty) => p.publishedDaysAgo ?? Number.MAX_SAFE_INTEGER;

function matches(p: RawProperty, f: SearchFilters): boolean {
  const price = comparablePrice(p);
  const { features = {} } = f;
  if (f.transaction && p.transaction !== f.transaction) return false;
  if (f.type && typeId(p.type) !== f.type) return false;
  if (f.neighborhood && toCard(p).neighborhood?.id !== f.neighborhood) return false;
  if (f.city && CITY.id !== f.city) return false;
  if (f.price_min !== undefined && (price === null || price < f.price_min)) return false;
  if (f.price_max !== undefined && (price === null || price > f.price_max)) return false;
  return Object.entries(features).every(([id, wanted]) => {
    const feature = FEATURES.find((ft) => featureId(ft[0]) === id);
    if (!feature) return true; // une caractéristique inconnue est ignorée
    const value = toDetail(p).features.find((x) => x.feature_id === id)?.value;
    if (feature[3] === "bool") return wanted !== true || value === true;
    return typeof value === "number" && typeof wanted === "number" && value >= wanted;
  });
}

function sorted(list: RawProperty[], sort: SearchSort): RawProperty[] {
  const byNewest = (a: RawProperty, b: RawProperty) => published(a) - published(b) || a.n - b.n;
  const cmp = (a: RawProperty, b: RawProperty) =>
    (comparablePrice(a) ?? 0) - (comparablePrice(b) ?? 0);
  return [...list].sort((a, b) => {
    if (sort === "price_asc") return cmp(a, b) || byNewest(a, b);
    if (sort === "price_desc") return cmp(b, a) || byNewest(a, b);
    if (sort === "newest") return byNewest(a, b);
    return group(a) - group(b) || byNewest(a, b);
  });
}

// H.8 : mêmes transaction, type, quartier et prix à ±25 %, puis on élargit cumulativement.
function similarLevel(base: RawProperty, c: RawProperty): number | null {
  const ref = comparablePrice(base) ?? 0;
  const price = comparablePrice(c) ?? 0;
  const priceOk = price >= ref * 0.75 && price <= ref * 1.25;
  const sameType = c.type === base.type;
  if (sameType && c.neighborhood === base.neighborhood && priceOk) return 0;
  if (sameType && priceOk) return 1;
  if (priceOk) return 2;
  return 3;
}

const hits = new Map<string, number>();
function rateLimitHit(key: string, limit: number): boolean {
  const count = (hits.get(key) ?? 0) + 1;
  hits.set(key, count);
  return count <= limit;
}

function validateInquiry(input: SubmitInquiryInput, p: RawProperty, mode: string) {
  if (input.kind === "visit_request") {
    if (mode !== "on_request") return fail({ kind: "conflict" });
    if (p.status !== "published") return fail({ kind: "conflict" });
    const today = todayIn(DEFAULT_TIMEZONE);
    const last = new Date(Date.parse(today) + VISIT_HORIZON_DAYS * DAY_MS)
      .toISOString()
      .slice(0, 10);
    if (!input.preferredDate || input.preferredDate < today || input.preferredDate > last) {
      return fail({ kind: "validation", fields: { preferredDate: "invalid" } });
    }
  }
  return null;
}

export const mockSource: PublicSource = {
  async getAgencyByHost(host) {
    return AGENCIES.find((a) => a.host === host.toLowerCase())?.agency ?? null;
  },
  async searchProperties(agencyId, filters, sort, page) {
    const all = sorted(
      visible(agencyId).filter((p) => matches(p, filters)),
      sort,
    );
    const current = Math.max(page, 1);
    const items = all.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map(toCard);
    return { items, total: all.length, page: current, page_size: PAGE_SIZE };
  },
  async getProperty(agencyId, ref) {
    const p = visible(agencyId).find(
      (x) => reference(x).toUpperCase() === ref.trim().toUpperCase(),
    );
    return p ? toDetail(p) : null;
  },
  async getSimilarProperties(agencyId, id) {
    const base = visible(agencyId).find((p) => propertyId(p) === id);
    if (!base) return [];
    return visible(agencyId)
      .filter((c) => c.n !== base.n && c.transaction === base.transaction)
      .map((c) => ({ c, level: similarLevel(base, c)! }))
      .sort((a, b) => a.level - b.level || published(a.c) - published(b.c))
      .slice(0, SIMILAR_LIMIT)
      .map(({ c }) => toCard(c));
  },
  async getHomeSections(agencyId) {
    const v = visible(agencyId);
    const cards = (list: RawProperty[], limit: number): PropertyCard[] =>
      sorted(list, "recommended").slice(0, limit).map(toCard);
    const land = (p: RawProperty) => p.type === "terrain";
    return {
      featured: sorted(v.filter(isFeatured), "newest").slice(0, 6).map(toCard),
      new: sorted(
        v.filter((p) => published(p) <= 14),
        "newest",
      )
        .slice(0, 8)
        .map(toCard),
      rent: cards(
        v.filter((p) => p.transaction === "rent" && !land(p)),
        8,
      ),
      sale: cards(
        v.filter((p) => p.transaction === "sale" && !land(p)),
        8,
      ),
      land: cards(v.filter(land), 8),
    };
  },
  async getSearchFacets(agencyId) {
    if (!AGENCIES.some((a) => a.agency.id === agencyId)) return null;
    const card = toCard(PROPERTIES[0]!);
    return {
      types: TYPES.map((t, i) => ({
        id: `00000000-0000-4000-8000-0000000003${String(i + 1).padStart(2, "0")}`,
        name: t[1],
        icon: t[2],
      })),
      cities: [CITY],
      neighborhoods: NEIGHBORHOODS.map((n) => ({
        id: nbId(n[0]),
        name: n[1],
        slug: n[0],
        city_id: card.city!.id,
      })),
      features: FEATURES.map((f) => ({
        id: featureId(f[0]),
        name: f[1],
        icon: f[2],
        value_type: f[3],
        unit: f[4],
        category: f[5],
      })),
    };
  },
  async getLegalText() {
    return null; // aucune agence de démonstration n'a saisi de texte : le texte par défaut s'affiche
  },
  async submitInquiry(input) {
    const agency = AGENCIES.find((a) => a.agency.id === input.agencyId)?.agency;
    const p = visible(input.agencyId).find((x) => propertyId(x) === input.propertyId);
    if (!agency || !p) return fail({ kind: "notFound" });
    const invalid = validateInquiry(input, p, agency.visit_booking_mode);
    if (invalid) return invalid;
    if (
      !rateLimitHit(`phone:${input.phone}`, PHONE_LIMIT) ||
      !rateLimitHit(`ip:${input.ipHash}`, IP_LIMIT)
    ) {
      return fail({ kind: "rateLimited" });
    }
    return ok({
      inquiry_id: `mock-${hits.size}-${Date.parse(daysAgo(0))}`,
      response_delay_hours: agency.response_delay_hours,
    });
  },
  async track() {
    return true;
  },
};
