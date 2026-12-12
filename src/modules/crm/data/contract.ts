import type { Ctx } from "@/modules/platform";
import type {
  ContactDetailView,
  ContactFilters,
  ContactItem,
  CrmCounts,
  InquiryCounts,
  InquiryFilters,
  InquiryItem,
  VisitCounts,
  VisitFilters,
  VisitItem,
} from "../types";

export type CrmData = {
  listInquiries(ctx: Ctx, filters: InquiryFilters): Promise<InquiryItem[]>;
  getInquiryCounts(ctx: Ctx): Promise<InquiryCounts>;
  getInquiry(ctx: Ctx, id: string): Promise<InquiryItem | null>;
  listVisits(ctx: Ctx, filters: VisitFilters): Promise<VisitItem[]>;
  getVisitCounts(ctx: Ctx): Promise<VisitCounts>;
  getVisit(ctx: Ctx, id: string): Promise<VisitItem | null>;
  listContacts(ctx: Ctx, filters: ContactFilters): Promise<ContactItem[]>;
  getContact(ctx: Ctx, id: string): Promise<ContactDetailView | null>;
  getCounts(ctx: Ctx): Promise<CrmCounts>;
};
