export { crmData, dataSource } from "./data";
export type { CrmData } from "./data/contract";
export type {
  ContactDetailView,
  ContactEventView,
  ContactFilters,
  ContactItem,
  CrmCounts,
  InquiryFilters,
  InquiryItem,
  VisitFilters,
  VisitItem,
} from "./types";
export { submitInquiryAction } from "./actions";
export {
  DAY_PERIODS,
  MESSAGE_MAX,
  VISIT_HORIZON_DAYS,
  NAME_MAX,
  informationSchema,
  visitRequestSchema,
  type InformationInput,
  type VisitRequestInput,
} from "./schemas";
export { InquiryForm, type InquiryFormProps } from "./components/InquiryForm";
