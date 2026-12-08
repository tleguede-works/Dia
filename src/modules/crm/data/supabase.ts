import { notWired } from "@/lib/not-wired";
import type { CrmData } from "./contract";

// Non branchée au MVP-E6 : les mêmes fonctions que `mock.ts`, avec la même signature (E7).
export const supabaseCrm: CrmData = {
  listInquiries: () => notWired("crm.listInquiries"),
  getInquiry: () => notWired("crm.getInquiry"),
  listVisits: () => notWired("crm.listVisits"),
  getVisit: () => notWired("crm.getVisit"),
  listContacts: () => notWired("crm.listContacts"),
  findContactByPhone: () => notWired("crm.findContactByPhone"),
  getContact: () => notWired("crm.getContact"),
  getCounts: () => notWired("crm.getCounts"),
};
