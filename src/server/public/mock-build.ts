// Construit les réponses de public_api à partir des fixtures, comme le fait la base (T-23) :
// mêmes champs, mêmes règles de visibilité (F.1), de fraîcheur (H.3) et de mise en avant (H.6).
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { CITY, FEATURES, NEIGHBORHOODS, TYPES, daysAgo } from "@/server/public/fixtures-catalog";
import { featureId, nbId, propertyId, reference, slugify, typeId } from "@/lib/demo/ids";
import type { RawProperty } from "@/server/public/fixtures-properties";
import type { PropertyCard, PropertyDetail } from "./schemas";

import { HIDDEN_AFTER_DAYS, STALE_AFTER_DAYS } from "@/lib/freshness";

// Photos de démonstration : de vraies photos libres de droits dans public/demo/ (ui-components.md
// §Screens). Tant qu'elles n'y sont pas, un bien n'a aucune photo et l'écran affiche le motif de marque.
const DEMO_DIR = join(process.cwd(), "public", "demo");
const hasDemoPhotos = () =>
  existsSync(DEMO_DIR) && readdirSync(DEMO_DIR).some((f) => /\.(webp|jpg)$/.test(f));
const photoCount = (p: RawProperty) => (hasDemoPhotos() ? p.photos : 0);

export const isVisible = (p: RawProperty) =>
  (p.status === "published" || p.status === "reserved") && p.confirmedDaysAgo <= HIDDEN_AFTER_DAYS;
export const isStale = (p: RawProperty) => p.confirmedDaysAgo > STALE_AFTER_DAYS;
export const isFeatured = (p: RawProperty) => p.featuredDays !== null && !isStale(p);

/** Prix comparable : le loyer ramené au mois (H.7), le prix pour une vente. */
export function comparablePrice(p: RawProperty): number | null {
  if (p.price === null) return null;
  return p.transaction === "rent" && p.period === "year" ? Math.round(p.price / 12) : p.price;
}

function photo(p: RawProperty, position: number) {
  const base = `/demo/${p.type}-${position}`;
  return {
    id: `${propertyId(p)}-p${position}`,
    variants: { list: `${base}-list.webp`, detail: `${base}-detail.webp`, og: `${base}-og.jpg` },
    width: 1280,
    height: 960,
    position,
    is_cover: position === 1,
  };
}

function coverOf(p: RawProperty) {
  const { variants, width, height } = photo(p, 1);
  return { variants, width, height };
}

export function toCard(p: RawProperty): PropertyCard {
  const type = TYPES.find((t) => t[0] === p.type)!;
  const nb = NEIGHBORHOODS.find((n) => n[0] === p.neighborhood)!;
  return {
    id: propertyId(p),
    reference: reference(p),
    slug: slugify(p.title),
    title: p.title,
    transaction: p.transaction,
    price: p.price,
    period: p.period,
    price_monthly_equiv: p.transaction === "rent" ? comparablePrice(p) : null,
    status: p.status === "reserved" ? "reserved" : "published",
    published_at: p.publishedDaysAgo === null ? null : daysAgo(p.publishedDaysAgo),
    is_stale: isStale(p),
    is_featured: isFeatured(p),
    type: { id: typeId(p.type), name: type[1], icon: type[2], base_key: p.type },
    city: CITY,
    neighborhood: { id: nbId(p.neighborhood), name: nb[1], slug: nb[0] },
    cover: photoCount(p) > 0 ? coverOf(p) : null,
    photo_count: photoCount(p),
    beds: p.beds,
    baths: p.baths,
    area: p.area,
  };
}

export function toDetail(p: RawProperty): PropertyDetail {
  const rent = p.transaction === "rent";
  const features = FEATURES.flatMap(([key, name, icon, valueType, unit, category]) => {
    const value =
      key === "chambres"
        ? p.beds
        : key === "salles-de-bain"
          ? p.baths
          : key === "surface-habitable"
            ? p.area
            : p.beds === null
              ? null
              : true;
    return value === null
      ? []
      : [{ feature_id: featureId(key), name, icon, value_type: valueType, unit, category, value }];
  });
  return {
    ...toCard(p),
    description: p.description,
    advance_months: rent ? 2 : null,
    deposit_months: rent ? 2 : null,
    commission_kind: "none",
    commission_value: null,
    commission_note: null,
    visit_fee: 0,
    landmark_text: "Près d'un repère fictif",
    photos: Array.from({ length: photoCount(p) }, (_, i) => photo(p, i + 1)),
    features,
  };
}

export { NEIGHBORHOODS, TYPES, FEATURES, CITY };
