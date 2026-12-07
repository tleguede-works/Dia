// Données fictives du back-office, tirées de supabase/seed.sql : mêmes agences, mêmes membres, mêmes
// biens, mêmes demandes et visites. Chaque ligne a exactement les colonnes des types générés. Les
// dates sont relatives à « maintenant » : le seed est construit à la demande, jamais à l'import.
import type { Tables } from "@/lib/supabase/types";
import {
  AGENCIES,
  AGENCY_FONCIER,
  AGENCY_HABITAT,
  CITY,
  DAY_MS,
  FEATURES,
  NEIGHBORHOODS,
  TYPES,
} from "@/server/public/fixtures-catalog";
import { featureId, nbId, propertyId, reference, slugify, typeId } from "./ids";
import { PROPERTIES } from "@/server/public/fixtures-properties";
import { buildCrm } from "./seed-crm";

export const uid = (kind: number, n: number) =>
  `00000000-0000-4000-8000-${String(kind).padStart(4, "0")}${String(n).padStart(8, "0")}`;

export const USER_MANAGER = uid(10, 1);
export const USER_SECRETARY = uid(10, 2);
export const USER_AGENT = uid(10, 3);
export const MEMBER_MANAGER_A = uid(11, 1);
export const MEMBER_MANAGER_B = uid(11, 2);
export const MEMBER_SECRETARY_A = uid(11, 3);
export const MEMBER_AGENT_A = uid(11, 4);
export const ROLE_IDS = { manager: uid(12, 1), secretary: uid(12, 2), agent: uid(12, 3) } as const;

const iso = (days: number) => new Date(Date.now() - days * DAY_MS).toISOString();

// Les deux agences partagent les mêmes `base_key` : l'identifiant encode l'agence pour rester unique.
const scopedId = (id: string, agencyIndex: number) =>
  id.slice(0, -2) + (agencyIndex * 16 + Number(id.slice(-2))).toString(16).padStart(2, "0");

export type Seed = ReturnType<typeof buildSeed>;
let cached: Seed | undefined;

/** Construit le seed à la première demande (après l'accès dynamique d'une page, jamais à l'import). */
export function getSeed(): Seed {
  cached ??= buildSeed();
  return cached;
}

function buildSeed() {
  const stamp = { created_at: iso(60), updated_at: iso(1) };
  const agencies: Tables<"agency">[] = AGENCIES.map(({ agency }, i) => ({
    id: agency.id,
    name: agency.name,
    slug: agency.slug,
    ref_prefix: agency.id === AGENCY_HABITAT ? "DHA" : "DFO",
    primary_color: agency.primary_color,
    secondary_color: null,
    logo_path: null,
    phone_e164: agency.phone_e164,
    whatsapp_e164: agency.whatsapp_e164,
    email: agency.email,
    address_text: agency.address,
    opening_hours: agency.opening_hours,
    city_id: CITY.id,
    status: "active",
    next_property_number: PROPERTIES.filter((p) => p.agency === agency.id).length + 1,
    ...stamp,
    ...(i ? {} : {}),
  }));
  const settings: Tables<"agency_settings">[] = AGENCIES.map(({ agency }) => ({
    agency_id: agency.id,
    visit_booking_mode: agency.visit_booking_mode,
    default_visit_fee: 0,
    max_featured: 6,
    min_photos: 3,
    response_delay_hours: 24,
    timezone: "Africa/Lome",
    visit_duration_min: 60,
    ...stamp,
  }));
  const domains: Tables<"agency_domain">[] = AGENCIES.map(({ agency, host }, i) => ({
    id: uid(13, i + 1),
    agency_id: agency.id,
    hostname: host,
    kind: "subdomain",
    is_primary: true,
    verified_at: iso(60),
    ...stamp,
  }));
  const roles: Tables<"role">[] = [
    { id: ROLE_IDS.manager, key: "manager", name: "Gestionnaire" },
    { id: ROLE_IDS.secretary, key: "secretary", name: "Secrétariat" },
    { id: ROLE_IDS.agent, key: "agent", name: "Agent" },
  ].map((r) => ({ ...r, agency_id: null, is_system: true, ...stamp }));
  const profiles: Tables<"profile">[] = [
    {
      user_id: USER_MANAGER,
      email: "gestionnaire@demo-dia.test",
      full_name: "Gestionnaire Démo",
      phone_e164: "+22890000011",
    },
    {
      user_id: USER_SECRETARY,
      email: "secretariat@demo-dia.test",
      full_name: "Secrétariat Démo",
      phone_e164: "+22890000012",
    },
    {
      user_id: USER_AGENT,
      email: "agent@demo-dia.test",
      full_name: "Agent Démo",
      phone_e164: "+22890000013",
    },
  ].map((p) => ({ ...p, ...stamp }));
  const membershipBase = {
    is_active: true,
    deactivated_at: null,
    deactivated_by_user_id: null,
    ...stamp,
  };
  const memberships: Tables<"membership">[] = [
    {
      id: MEMBER_MANAGER_A,
      agency_id: AGENCY_HABITAT,
      user_id: USER_MANAGER,
      role_id: ROLE_IDS.manager,
    },
    {
      id: MEMBER_MANAGER_B,
      agency_id: AGENCY_FONCIER,
      user_id: USER_MANAGER,
      role_id: ROLE_IDS.manager,
    },
    {
      id: MEMBER_SECRETARY_A,
      agency_id: AGENCY_HABITAT,
      user_id: USER_SECRETARY,
      role_id: ROLE_IDS.secretary,
    },
    { id: MEMBER_AGENT_A, agency_id: AGENCY_HABITAT, user_id: USER_AGENT, role_id: ROLE_IDS.agent },
  ].map((m) => ({ ...membershipBase, ...m }));

  const catalog = AGENCIES.flatMap(({ agency }, a) => ({
    types: TYPES.map(([key, name, icon], i): Tables<"property_type"> => ({
      id: scopedId(typeId(key), a),
      agency_id: agency.id,
      name,
      icon,
      position: i + 1,
      base_key: key,
      is_active: true,
      ...stamp,
    })),
    neighborhoods: NEIGHBORHOODS.map(([slug, name], i): Tables<"neighborhood"> => ({
      id: scopedId(nbId(slug), a),
      agency_id: agency.id,
      city_id: CITY.id,
      name,
      slug,
      base_key: slug,
      is_active: i !== 9 || a === 0,
      ...stamp,
    })),
    features: FEATURES.map(
      ([key, name, icon, valueType, unit, category], i): Tables<"feature"> => ({
        id: scopedId(featureId(key), a),
        agency_id: agency.id,
        name,
        icon,
        value_type: valueType,
        unit,
        category,
        is_filterable: true,
        is_active: true,
        position: i + 1,
        base_key: key,
        ...stamp,
      }),
    ),
  }));

  const agentOf = (n: number) =>
    [1, 2, 4, 6, 7, 9, 10].includes(n)
      ? MEMBER_AGENT_A
      : [3, 5, 8, 11, 12].includes(n)
        ? MEMBER_MANAGER_A
        : null;
  const properties: Tables<"property">[] = PROPERTIES.map((p) => {
    const agencyIndex = AGENCIES.findIndex(({ agency }) => agency.id === p.agency);
    return {
      id: propertyId(p),
      agency_id: p.agency,
      agent_id: p.agency === AGENCY_HABITAT ? agentOf(p.n) : null,
      reference: reference(p),
      slug: slugify(p.title),
      title: p.title,
      transaction: p.transaction,
      status: p.status,
      property_type_id: scopedId(typeId(p.type), agencyIndex),
      neighborhood_id: scopedId(nbId(p.neighborhood), agencyIndex),
      city_id: CITY.id,
      price: p.price,
      period: p.period,
      price_monthly_equiv:
        p.transaction === "rent" && p.price
          ? p.period === "year"
            ? Math.round(p.price / 12)
            : p.price
          : null,
      description: p.description,
      advance_months: p.transaction === "rent" ? 2 : null,
      deposit_months: p.transaction === "rent" ? 2 : null,
      commission_kind: "none",
      commission_value: null,
      commission_note: null,
      visit_fee: null,
      landmark_text: "Près d'un repère fictif",
      featured_until: p.featuredDays === null ? null : iso(-p.featuredDays),
      published_at: p.publishedDaysAgo === null ? null : iso(p.publishedDaysAgo),
      availability_confirmed_at: p.status === "draft" ? null : iso(p.confirmedDaysAgo),
      archived_at: p.status === "archived" ? iso(3) : null,
      freshness_notified_at: null,
      hidden_notified_at: null,
      created_by_user_id: USER_MANAGER,
      created_at: iso(70),
      updated_at: iso(1),
    };
  });
  const privateLocations: Tables<"property_private_location">[] = PROPERTIES.map((p) => ({
    property_id: propertyId(p),
    agency_id: p.agency,
    address_text: `Rue des Tests Privés 42, ${p.neighborhood} (adresse fictive)`,
    access_notes: "Portail bleu, sonner deux fois (note fictive)",
    ...stamp,
  }));

  return {
    agencies,
    settings,
    domains,
    roles,
    profiles,
    memberships,
    catalog,
    properties,
    privateLocations,
    ...buildCrm(iso),
  };
}
