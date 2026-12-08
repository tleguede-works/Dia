import type { Ctx } from "@/modules/platform";
import type {
  ContactDetailView,
  ContactFilters,
  ContactItem,
  CrmCounts,
  InquiryFilters,
  InquiryItem,
  VisitFilters,
  VisitItem,
} from "../types";

export type CrmData = {
  listInquiries(ctx: Ctx, filters: InquiryFilters): Promise<InquiryItem[]>;
  getInquiry(ctx: Ctx, id: string): Promise<InquiryItem | null>;
  listVisits(ctx: Ctx, filters: VisitFilters): Promise<VisitItem[]>;
  getVisit(ctx: Ctx, id: string): Promise<VisitItem | null>;
  listContacts(ctx: Ctx, filters: ContactFilters): Promise<ContactItem[]>;
  /** Recherche par numéro normalisé dans l'agence (dédoublonnage H.5). */
  findContactByPhone(ctx: Ctx, phone: string): Promise<ContactItem | null>;
  getContact(ctx: Ctx, id: string): Promise<ContactDetailView | null>;
  getCounts(ctx: Ctx): Promise<CrmCounts>;
};
