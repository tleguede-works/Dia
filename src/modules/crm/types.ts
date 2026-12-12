import type { Tables } from "@/lib/supabase/types";

export type InquiryStatus = Tables<"inquiry">["status"];
export type VisitStatus = Tables<"visit">["status"];
export type ContactStage = Tables<"contact">["stage"];

export type InquiryItem = {
  id: string;
  createdAt: string;
  kind: "information" | "visit_request";
  status: InquiryStatus;
  contactId: string;
  contactName: string;
  contactPhone: string | null;
  contactEmail: string | null;
  propertyId: string;
  propertyTitle: string;
  propertyReference: string;
  propertyNeighborhood: string;
  /** Agent du bien : la portée « siennes » d'une demande se lit sur lui (G.3). */
  propertyAgentId: string | null;
  preferredDate: string | null;
  preferredPeriod: "morning" | "afternoon" | "any" | null;
  message: string | null;
  refusalReason: string | null;
  handledAt: string | null;
  visitId: string | null;
};

export type VisitItem = {
  id: string;
  createdAt: string;
  startsAt: string;
  endsAt: string | null;
  status: VisitStatus;
  inquiryId: string | null;
  propertyId: string;
  propertyTitle: string;
  propertyReference: string;
  propertyNeighborhood: string;
  /** Point de repère public : il remplace l'adresse exacte dans les messages (TRA-03). */
  landmark: string | null;
  contactId: string;
  contactName: string;
  contactPhone: string | null;
  agentId: string | null;
  agentName: string | null;
  bookedBy: Tables<"visit">["booked_by"];
  cancelledBy: Tables<"visit">["cancelled_by"];
  cancelReason: Tables<"visit">["cancel_reason"];
  cancelNote: string | null;
  cancelledAt: string | null;
};

export type ContactItem = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  stage: ContactStage;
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

export type InquiryFilters = { status?: InquiryStatus; page?: number };
export type ContactFilters = { q?: string; stage?: ContactStage };
export type VisitFilters = { when?: "upcoming" | "past"; page?: number };
export type InquiryCounts = Record<InquiryStatus, number>;
export type VisitCounts = { upcoming: number; past: number };
export type CrmCounts = { newInquiries: number; upcomingVisits: number; toReassign: number };
