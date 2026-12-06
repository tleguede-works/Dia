// Catalogue fictif du site public, tiré de supabase/seed.sql (agences, types, quartiers).
import type { Agency } from "./schemas";

export const DAY_MS = 86_400_000;
export const daysAgo = (days: number): string => new Date(Date.now() - days * DAY_MS).toISOString();

const LOME = { id: "00000000-0000-4000-8000-00000000c001", name: "Lomé", slug: "lome" };

export const AGENCY_HABITAT = "00000000-0000-4000-8000-0000000000a1";
export const AGENCY_FONCIER = "00000000-0000-4000-8000-0000000000b2";

const agencyBase = {
  logo_path: null,
  secondary_color: null,
  city: LOME,
  default_visit_fee: 0,
  response_delay_hours: 24,
  timezone: "Africa/Lome",
  host_is_primary: true,
};

export const AGENCIES: Array<{ host: string; agency: Agency }> = [
  {
    host: "demo-habitat.localhost",
    agency: {
      ...agencyBase,
      id: AGENCY_HABITAT,
      name: "Demo Habitat",
      slug: "demo-habitat",
      primary_color: "#1F5C4D",
      phone_e164: "+22890000001",
      whatsapp_e164: "+22890000001",
      email: "contact@demo-habitat.test",
      address: "Boulevard de démonstration, Lomé (adresse fictive)",
      opening_hours: "Du lundi au samedi, de 8 h à 18 h",
      visit_booking_mode: "on_request",
      primary_hostname: "demo-habitat.localhost",
    },
  },
  {
    host: "demo-foncier.localhost",
    agency: {
      ...agencyBase,
      id: AGENCY_FONCIER,
      name: "Demo Foncier",
      slug: "demo-foncier",
      primary_color: null,
      phone_e164: "+22890000002",
      whatsapp_e164: "+22890000002",
      email: "contact@demo-foncier.test",
      address: "Rue de démonstration, Lomé (adresse fictive)",
      opening_hours: "Du lundi au vendredi, de 8 h à 17 h",
      visit_booking_mode: "contact_only",
      primary_hostname: "demo-foncier.localhost",
    },
  },
];

export const CITY = LOME;

export const TYPES = [
  ["appartement", "Appartement", "building"],
  ["chambre-salon", "Chambre-salon", "key"],
  ["studio", "Studio", "bed"],
  ["maison", "Maison", "home"],
  ["villa", "Villa", "home"],
  ["terrain", "Terrain", "area"],
  ["bureau", "Bureau", "building"],
  ["boutique", "Boutique", "grid"],
] as const;

export const NEIGHBORHOODS = [
  ["adidogome", "Adidogomé"],
  ["agoe", "Agoè"],
  ["baguida", "Baguida"],
  ["be", "Bè"],
  ["kegue", "Kégué"],
  ["kodjoviakope", "Kodjoviakopé"],
  ["legbassito", "Légbassito"],
  ["sagbado", "Sagbado"],
  ["tokoin", "Tokoin"],
  ["totsi", "Totsi"],
] as const;

/** Caractéristiques filtrables de départ (L-3) ; `key` = base_key, repris du seed. */
export const FEATURES = [
  ["chambres", "Chambres", "bed", "number", null, "interior"],
  ["salles-de-bain", "Salles de bain", "bath", "number", null, "interior"],
  ["surface-habitable", "Surface habitable", "area", "number", "m²", "interior"],
  ["eau-courante", "Eau courante", "check", "bool", null, "interior"],
  [
    "compteur-electrique-personnel",
    "Compteur électrique personnel",
    "check",
    "bool",
    null,
    "interior",
  ],
] as const;
