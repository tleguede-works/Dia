// Biens fictifs du site public, tirés de supabase/seed.sql : un par statut de F.1, un périmé (J+30),
// un masqué (J+45), puis Demo Foncier. Aucune adresse privée (TRA-03).
import { AGENCY_FONCIER, AGENCY_HABITAT, NEIGHBORHOODS, TYPES } from "./fixtures-catalog";

export type RawProperty = {
  n: number;
  agency: string;
  title: string;
  transaction: "rent" | "sale";
  type: (typeof TYPES)[number][0];
  neighborhood: (typeof NEIGHBORHOODS)[number][0];
  price: number | null;
  period: "month" | "year" | "once" | null;
  beds: number | null;
  baths: number | null;
  area: number | null;
  photos: number;
  description: string | null;
  status: "draft" | "published" | "reserved" | "rented" | "sold" | "archived";
  publishedDaysAgo: number | null;
  confirmedDaysAgo: number;
  featuredDays: number | null;
};

const base = { confirmedDaysAgo: 1, featuredDays: null, publishedDaysAgo: null } as const;

// Un bien par statut de F.1, un périmé (J+30), un masqué (J+45), puis Demo Foncier.
// prettier-ignore
export const PROPERTIES: RawProperty[] = [
  { ...base, n: 1, agency: AGENCY_HABITAT, title: "Villa en cours de rédaction", transaction: "sale", type: "villa", neighborhood: "adidogome", price: null, period: null, beds: 4, baths: 3, area: 220, photos: 1, description: null, status: "draft", },
  { ...base, n: 2, agency: AGENCY_HABITAT, title: "Appartement lumineux à Tokoin", transaction: "rent", type: "appartement", neighborhood: "tokoin", price: 150000, period: "month", beds: 3, baths: 2, area: 95, photos: 4, description: "Appartement au deuxième étage, séjour, trois chambres, cuisine séparée. Quartier calme.", status: "published", publishedDaysAgo: 2, featuredDays: 15, },
  { ...base, n: 3, agency: AGENCY_HABITAT, title: "Maison familiale à Agoè", transaction: "sale", type: "maison", neighborhood: "agoe", price: 35000000, period: "once", beds: 4, baths: 2, area: 180, photos: 5, description: "Maison avec cour, quatre chambres, forage et compteur personnel.", status: "published", publishedDaysAgo: 5, },
  { ...base, n: 4, agency: AGENCY_HABITAT, title: "Chambre-salon à Bè", transaction: "rent", type: "chambre-salon", neighborhood: "be", price: 45000, period: "month", beds: 1, baths: 1, area: 30, photos: 3, description: "Chambre-salon avec douche interne, proche des commerces.", status: "published", publishedDaysAgo: 9, },
  { ...base, n: 5, agency: AGENCY_HABITAT, title: "Terrain viabilisé à Baguida", transaction: "sale", type: "terrain", neighborhood: "baguida", price: 8000000, period: "once", beds: null, baths: null, area: 500, photos: 3, description: "Terrain de 500 m² avec titre foncier, accès par une route praticable.", status: "published", publishedDaysAgo: 12, },
  { ...base, n: 6, agency: AGENCY_HABITAT, title: "Appartement meublé à Kodjoviakopé", transaction: "rent", type: "appartement", neighborhood: "kodjoviakope", price: 1800000, period: "year", beds: 2, baths: 1, area: 70, photos: 3, description: "Appartement meublé, loyer annuel, idéal pour une personne en mission.", status: "published", publishedDaysAgo: 3, },
  { ...base, n: 7, agency: AGENCY_HABITAT, title: "Studio à Kégué", transaction: "rent", type: "studio", neighborhood: "kegue", price: 60000, period: "month", beds: 1, baths: 1, area: 25, photos: 3, description: "Studio propre avec eau courante.", status: "published", publishedDaysAgo: 40, confirmedDaysAgo: 35, },
  { ...base, n: 8, agency: AGENCY_HABITAT, title: "Villa d'angle à Adidogomé", transaction: "sale", type: "villa", neighborhood: "adidogome", price: 85000000, period: "once", beds: 5, baths: 4, area: 300, photos: 4, description: "Villa avec jardin et garage. Disponibilité à reconfirmer.", status: "published", publishedDaysAgo: 60, confirmedDaysAgo: 50, },
  { ...base, n: 9, agency: AGENCY_HABITAT, title: "Appartement réservé à Adidogomé", transaction: "rent", type: "appartement", neighborhood: "adidogome", price: 200000, period: "month", beds: 3, baths: 2, area: 110, photos: 3, description: null, status: "reserved", publishedDaysAgo: 6, },
  { ...base, n: 10, agency: AGENCY_HABITAT, title: "Maison louée à Totsi", transaction: "rent", type: "maison", neighborhood: "totsi", price: 120000, period: "month", beds: 3, baths: 1, area: 90, photos: 3, description: null, status: "rented", publishedDaysAgo: 20, },
  { ...base, n: 11, agency: AGENCY_HABITAT, title: "Villa vendue à Agoè", transaction: "sale", type: "villa", neighborhood: "agoe", price: 60000000, period: "once", beds: 4, baths: 3, area: 200, photos: 3, description: null, status: "sold", publishedDaysAgo: 30, },
  { ...base, n: 12, agency: AGENCY_HABITAT, title: "Bureau archivé à Tokoin", transaction: "rent", type: "bureau", neighborhood: "tokoin", price: 250000, period: "month", beds: null, baths: 1, area: 60, photos: 3, description: null, status: "archived", },
  { ...base, n: 13, agency: AGENCY_FONCIER, title: "Terrain de 600 m² à Sagbado", transaction: "sale", type: "terrain", neighborhood: "sagbado", price: 6500000, period: "once", beds: null, baths: null, area: 600, photos: 3, description: "Terrain plat, borné, titre foncier disponible.", status: "published", publishedDaysAgo: 4, },
  { ...base, n: 14, agency: AGENCY_FONCIER, title: "Maison à Légbassito", transaction: "sale", type: "maison", neighborhood: "legbassito", price: 28000000, period: "once", beds: 3, baths: 2, area: 140, photos: 4, description: "Maison de trois chambres avec cour et clôture.", status: "published", publishedDaysAgo: 8, },
  { ...base, n: 15, agency: AGENCY_FONCIER, title: "Boutique en préparation", transaction: "rent", type: "boutique", neighborhood: "totsi", price: null, period: null, beds: null, baths: null, area: 40, photos: 2, description: null, status: "draft", },
];
