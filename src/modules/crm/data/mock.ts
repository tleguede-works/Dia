import { getSeed } from "@/lib/demo/seed";
import { scopeOf } from "@/lib/permissions";
import type { Tables } from "@/lib/supabase/types";
import type { Ctx } from "@/modules/platform";
import type { ContactDetailView, ContactItem, InquiryItem, VisitItem } from "../types";
import type { CrmData } from "./contract";

const propertyOf = (id: string) => getSeed().properties.find((p) => p.id === id)!;
const contactOf = (id: string) => getSeed().contacts.find((c) => c.id === id)!;

function inquiryView(i: Tables<"inquiry">): InquiryItem {
  const property = propertyOf(i.property_id);
  const contact = contactOf(i.contact_id);
  return {
    id: i.id,
    createdAt: i.created_at,
    kind: i.kind,
    status: i.status,
    contactId: contact.id,
    contactName: contact.full_name,
    contactPhone: contact.phone_e164,
    propertyId: property.id,
    propertyTitle: property.title ?? "",
    propertyReference: property.reference,
    preferredDate: i.preferred_date,
    preferredPeriod: i.preferred_period,
    message: i.message,
    refusalReason: i.refusal_reason,
    visitId: i.visit_id,
  };
}

function visitView(v: Tables<"visit">): VisitItem {
  const seed = getSeed();
  const property = propertyOf(v.property_id);
  const contact = contactOf(v.contact_id);
  const agent = seed.memberships.find((m) => m.id === v.agent_id);
  const profile = agent && seed.profiles.find((u) => u.user_id === agent.user_id);
  const nb = seed.catalog
    .flatMap((c) => c.neighborhoods)
    .find((n) => n.id === property.neighborhood_id);
  return {
    id: v.id,
    startsAt: v.starts_at,
    endsAt: v.ends_at,
    status: v.status,
    propertyId: property.id,
    propertyTitle: property.title ?? "",
    propertyReference: property.reference,
    neighborhoodName: nb?.name ?? "",
    contactId: contact.id,
    contactName: contact.full_name,
    contactPhone: contact.phone_e164,
    agentId: v.agent_id,
    agentName: profile?.full_name ?? null,
    inquiryId: v.inquiry_id,
    cancelReason: v.cancel_reason,
    cancelNote: v.cancel_note,
  };
}

// Portée « siennes » (G.3) : demande = bien dont je suis l'agent ; visite = visite qui m'est affectée.
const ownInquiry = (ctx: Ctx, i: Tables<"inquiry">) =>
  scopeOf(ctx.role, "inquiry.read") === "all" ||
  propertyOf(i.property_id).agent_id === ctx.memberId;
const ownVisit = (ctx: Ctx, v: Tables<"visit">) =>
  scopeOf(ctx.role, "visit.read") === "all" || v.agent_id === ctx.memberId;
const ownContact = (ctx: Ctx, c: Tables<"contact">) => {
  if (scopeOf(ctx.role, "contact.read") === "all") return true;
  const seed = getSeed();
  return (
    seed.visits.some((v) => v.contact_id === c.id && v.agent_id === ctx.memberId) ||
    seed.inquiries.some(
      (i) => i.contact_id === c.id && propertyOf(i.property_id).agent_id === ctx.memberId,
    )
  );
};

const inquiries = (ctx: Ctx) =>
  getSeed().inquiries.filter((i) => i.agency_id === ctx.agency.id && ownInquiry(ctx, i));
const visits = (ctx: Ctx) =>
  getSeed().visits.filter((v) => v.agency_id === ctx.agency.id && ownVisit(ctx, v));
const contactItem = (c: Tables<"contact">): ContactItem => ({
  id: c.id,
  name: c.deleted_at ? "Contact supprimé" : c.full_name,
  phone: c.phone_e164,
  email: c.email,
  stage: c.stage,
  createdAt: c.created_at,
  anonymized: c.deleted_at !== null,
  consentSource: c.consent_source,
  consentAt: c.consent_at,
});

export const mockCrm: CrmData = {
  async listInquiries(ctx, filters) {
    return inquiries(ctx)
      .filter((i) => !filters.status || i.status === filters.status)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .map(inquiryView);
  },
  async getInquiry(ctx, id) {
    const found = inquiries(ctx).find((i) => i.id === id);
    return found ? inquiryView(found) : null;
  },
  async listVisits(ctx, filters) {
    const now = Date.now();
    return visits(ctx)
      .filter(
        (v) =>
          !filters.when ||
          (filters.when === "upcoming"
            ? Date.parse(v.starts_at) >= now
            : Date.parse(v.starts_at) < now),
      )
      .sort((a, b) =>
        filters.when === "past"
          ? Date.parse(b.starts_at) - Date.parse(a.starts_at)
          : Date.parse(a.starts_at) - Date.parse(b.starts_at),
      )
      .map(visitView);
  },
  async getVisit(ctx, id) {
    const found = visits(ctx).find((v) => v.id === id);
    return found ? visitView(found) : null;
  },
  async listContacts(ctx, filters) {
    const q = filters.q?.trim().toLowerCase();
    return getSeed()
      .contacts.filter((c) => c.agency_id === ctx.agency.id && ownContact(ctx, c))
      .filter((c) => !filters.stage || c.stage === filters.stage)
      .filter(
        (c) => !q || c.full_name.toLowerCase().includes(q) || (c.phone_e164 ?? "").includes(q),
      )
      .map(contactItem);
  },
  async findContactByPhone(ctx, phone) {
    const found = getSeed().contacts.find(
      (c) => c.agency_id === ctx.agency.id && c.phone_e164 === phone && !c.deleted_at,
    );
    return found ? contactItem(found) : null;
  },
  async getContact(ctx, id) {
    const seed = getSeed();
    const c = seed.contacts.find(
      (x) => x.id === id && x.agency_id === ctx.agency.id && ownContact(ctx, x),
    );
    if (!c) return null;
    const detail: ContactDetailView = {
      ...contactItem(c),
      inquiries: inquiries(ctx)
        .filter((i) => i.contact_id === c.id)
        .map(inquiryView),
      visits: visits(ctx)
        .filter((v) => v.contact_id === c.id)
        .map(visitView),
      events: seed.contactEvents
        .filter((e) => e.contact_id === c.id)
        .map((e) => ({
          id: e.id,
          type: e.type,
          at: e.created_at,
          text: String((e.data as Record<string, unknown>).note ?? ""),
        })),
    };
    return detail;
  },
  async getCounts(ctx) {
    const now = Date.now();
    return {
      newInquiries: inquiries(ctx).filter((i) => i.status === "new").length,
      upcomingVisits: visits(ctx).filter(
        (v) =>
          Date.parse(v.starts_at) >= now && (v.status === "assigned" || v.status === "confirmed"),
      ).length,
      toReassign: visits(ctx).filter((v) => v.status === "to_reassign").length,
    };
  },
};
