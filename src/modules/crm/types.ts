import type { Tables } from "@/lib/supabase/types";

export type InquiryItem = {
  id: string;
  createdAt: string;
  kind: "information" | "visit_request";
  status: Tables<"inquiry">["status"];
  contactId: string;
  contactName: string;
  contactPhone: string | null;
  propertyId: string;
  propertyTitle: string;
  propertyReference: string;
  preferredDate: string | null;
  preferredPeriod: "morning" | "afternoon" | "any" | null;
  message: string | null;
  refusalReason: string | null;
  visitId: string | null;
};

export type VisitItem = {
  id: string;
  startsAt: string;
  endsAt: string;
  status: Tables<"visit">["status"];
  propertyId: string;
  propertyTitle: string;
  propertyReference: string;
  neighborhoodName: string;
  contactId: string;
  contactName: string;
  contactPhone: string | null;
  agentId: string | null;
  agentName: string | null;
  inquiryId: string | null;
  cancelReason: Tables<"visit">["cancel_reason"];
  cancelNote: string | null;
};

export type ContactItem = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  stage: Tables<"contact">["stage"];
  createdAt: string;
  anonymized: boolean;
  consentSource: Tables<"contact">["consent_source"];
  consentAt: string | null;
};

export type ContactEventView = {
  id: string;
  type: Tables<"contact_event">["type"];
  at: string;
  text: string;
};

export type ContactDetailView = ContactItem & {
  inquiries: InquiryItem[];
  visits: VisitItem[];
  events: ContactEventView[];
};

export type InquiryFilters = { status?: Tables<"inquiry">["status"] };
export type ContactFilters = { q?: string; stage?: Tables<"contact">["stage"] };
export type VisitFilters = { when?: "upcoming" | "past" };
export type CrmCounts = { newInquiries: number; upcomingVisits: number; toReassign: number };
