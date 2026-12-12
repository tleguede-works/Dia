// Contacts, demandes, visites, notifications et invitation de démonstration (suite de seed.ts).
import type { Tables } from "@/lib/supabase/types";
import { AGENCY_HABITAT, DAY_MS } from "@/server/public/fixtures-catalog";
import { propertyId } from "./ids";
import { PROPERTIES } from "@/server/public/fixtures-properties";
import {
  MEMBER_AGENT_A,
  MEMBER_MANAGER_A,
  ROLE_IDS,
  USER_AGENT,
  USER_MANAGER,
  USER_SECRETARY,
  uid,
} from "./seed";

const a = AGENCY_HABITAT;
const prop = (n: number) => propertyId(PROPERTIES.find((p) => p.n === n)!);

export function buildCrm(iso: (days: number) => string) {
  const at = (days: number, hour = 9) => {
    const d = new Date(Date.now() + days * DAY_MS);
    d.setUTCHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const day = (days: number) => at(days).slice(0, 10);
  const stamp = { created_at: iso(5), updated_at: iso(1) };

  const contactRows = [
    [1, "Visiteur Démo Un", "+22890000101", "visiteur1@demo-dia.test", "web_form", "new"],
    [2, "Visiteur Démo Deux", "+22890000102", null, "web_form", "visit_scheduled"],
    [3, "Visiteur Démo Trois", "+22890000103", null, "oral", "visited"],
    [4, "Visiteur Démo Quatre", "+22890000104", null, "web_form", "lost"],
    [5, "Visiteur Démo Cinq", "+22890000105", null, "web_form", "new"],
    [6, "Visiteur Démo Six", "+22890000106", null, "web_form", "visit_scheduled"],
    [7, "Visiteur Démo Sept", "+22890000107", null, "web_form", "new"],
  ] as const;
  const contacts: Tables<"contact">[] = contactRows.map(
    ([n, name, phone, email, source, stage]) => ({
      id: uid(20, n),
      agency_id: a,
      full_name: name,
      phone_e164: n === 5 ? null : phone,
      email,
      consent_at: iso(5),
      consent_source: source,
      stage,
      deleted_at: n === 5 ? iso(1) : null,
      ...stamp,
    }),
  );

  const inq = (
    n: number,
    contact: number,
    property: number,
    kind: "information" | "visit_request",
    status: Tables<"inquiry">["status"],
    extra: Partial<Tables<"inquiry">> = {},
  ): Tables<"inquiry"> => ({
    id: uid(21, n),
    agency_id: a,
    contact_id: uid(20, contact),
    property_id: prop(property),
    kind,
    status,
    source: "web_form",
    submitted_name: contactRows[contact - 1]![1],
    message: null,
    preferred_date: null,
    preferred_period: null,
    refusal_reason: null,
    handled_at: status === "new" ? null : iso(1),
    handled_by_user_id: status === "new" ? null : USER_SECRETARY,
    visit_id: null,
    ...stamp,
    ...extra,
  });
  const inquiries: Tables<"inquiry">[] = [
    inq(1, 1, 3, "information", "new", { message: "Le prix est-il négociable ?" }),
    inq(2, 1, 2, "visit_request", "new", { preferred_date: day(3), preferred_period: "morning" }),
    inq(3, 5, 4, "visit_request", "qualified", { preferred_date: day(5), preferred_period: "any" }),
    inq(4, 4, 5, "information", "refused", {
      message: "Le terrain est-il toujours libre ?",
      refusal_reason: "Bien déjà promis à un autre client (fictif)",
    }),
    inq(5, 3, 3, "information", "closed", { message: "Merci, j'ai trouvé un autre bien." }),
    inq(6, 2, 2, "visit_request", "converted", {
      preferred_date: day(2),
      preferred_period: "afternoon",
      visit_id: uid(22, 1),
    }),
    inq(7, 3, 6, "visit_request", "converted", {
      preferred_date: day(-4),
      preferred_period: "morning",
      visit_id: uid(22, 2),
    }),
  ];

  const vis = (
    n: number,
    contact: number,
    property: number,
    startsInDays: number,
    status: Tables<"visit">["status"],
    extra: Partial<Tables<"visit">> = {},
  ): Tables<"visit"> => ({
    id: uid(22, n),
    agency_id: a,
    contact_id: uid(20, contact),
    property_id: prop(property),
    inquiry_id: null,
    agent_id: MEMBER_AGENT_A,
    starts_at: at(startsInDays, 10),
    ends_at: at(startsInDays, 11),
    status,
    booked_by: "member",
    cancelled_by: null,
    cancel_reason: null,
    cancel_note: null,
    cancelled_at: null,
    created_by_user_id: USER_SECRETARY,
    ...stamp,
    ...extra,
  });
  const visits: Tables<"visit">[] = [
    vis(1, 2, 2, 2, "assigned", { inquiry_id: uid(21, 6) }),
    vis(2, 3, 6, -3, "done", { inquiry_id: uid(21, 7) }),
    vis(3, 6, 4, -5, "no_show"),
    // H.9 : le bien est devenu indisponible, la visite à venir est annulée par le système.
    vis(4, 7, 5, 4, "cancelled", {
      cancelled_by: "system",
      cancel_reason: "property_unavailable",
      cancelled_at: iso(1),
    }),
    vis(5, 2, 9, 6, "to_reassign"),
    // Visite affectée dont l'heure est passée : B-67 peut être renseigné (F.3).
    vis(6, 6, 8, -1, "assigned"),
    // Visite d'un autre agent : la portée « siennes » de G.3 masque la visite à l'agent Démo.
    vis(7, 7, 3, 5, "assigned", { agent_id: MEMBER_MANAGER_A }),
  ];

  const events: Tables<"contact_event">[] = [
    {
      id: uid(23, 1),
      agency_id: a,
      contact_id: uid(20, 1),
      type: "note",
      data: { note: "Souhaite visiter en matinée (note fictive)." },
      author_user_id: USER_SECRETARY,
      created_at: iso(2),
    },
    {
      id: uid(23, 2),
      agency_id: a,
      contact_id: uid(20, 3),
      type: "stage_change",
      data: { from: "new", to: "visited" },
      author_user_id: USER_SECRETARY,
      created_at: iso(3),
    },
  ];

  const note = (
    n: number,
    type: string,
    payload: Record<string, string>,
    read: boolean,
    user: string,
  ): Tables<"notification"> => ({
    id: uid(24, n),
    agency_id: a,
    recipient_user_id: user,
    recipient_email: null,
    channel: "in_app",
    event_type: type,
    payload,
    status: "sent",
    attempts: 1,
    last_error: null,
    next_attempt_at: iso(1),
    sent_at: iso(1),
    read_at: read ? iso(0) : null,
    created_at: iso(n),
    updated_at: iso(n),
  });
  const notifications: Tables<"notification">[] = [
    ...[USER_MANAGER, USER_SECRETARY].flatMap((user, k) => [
      note(
        1 + k * 10,
        "inquiry.new",
        {
          inquiry_id: uid(21, 2),
          title: "Nouvelle demande de visite",
          text: "Visiteur Démo Un · Appartement lumineux à Tokoin",
        },
        false,
        user,
      ),
      note(
        2 + k * 10,
        "property.to_confirm",
        { property_id: prop(7), title: "Bien à reconfirmer", text: "Studio à Kégué" },
        false,
        user,
      ),
      note(
        3 + k * 10,
        "visit.assigned",
        { visit_id: uid(22, 1), title: "Visite programmée", text: "Appartement lumineux à Tokoin" },
        true,
        user,
      ),
    ]),
    note(
      31,
      "inquiry.new",
      {
        inquiry_id: uid(21, 2),
        title: "Nouvelle demande sur votre bien",
        text: "Appartement lumineux à Tokoin",
      },
      false,
      USER_AGENT,
    ),
  ];

  const invitations: Tables<"invitation">[] = [
    {
      id: uid(25, 1),
      agency_id: a,
      email: "nouvel.agent@demo-dia.test",
      kind: "member",
      role_id: ROLE_IDS.agent,
      token_hash: "hash-fictif",
      invited_by_user_id: USER_MANAGER,
      accepted_at: null,
      revoked_at: null,
      expires_at: iso(-6),
      ...stamp,
    },
  ];
  const legalTexts: Tables<"agency_legal_text">[] = [];
  return {
    contacts,
    inquiries,
    visits,
    contactEvents: events,
    notifications,
    invitations,
    legalTexts,
  };
}
