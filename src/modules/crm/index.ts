export { crmData, dataSource } from "./data";
export type { CrmData } from "./data/contract";
export type {
  ContactDetailView,
  ContactEventView,
  ContactFilters,
  ContactItem,
  ContactStage,
  CrmCounts,
  InquiryCounts,
  InquiryFilters,
  InquiryItem,
  InquiryStatus,
  VisitCounts,
  VisitFilters,
  VisitItem,
  VisitStatus,
} from "./types";
export { assignableAgents } from "./agents";
export { submitInquiryAction } from "./actions";
export { convertInquiry, processInquiry } from "./inquiry-actions";
export { cancelVisit, createVisit, setVisitStatus, updateVisit } from "./visit-actions";
export {
  cancelVisitSteps,
  inquirySteps,
  visitCreateSteps,
  visitScheduleSteps,
  visitStatusSteps,
  type VisitCreateLists,
  type VisitScheduleLists,
} from "./forms";
export {
  canAssignVisit,
  canCancelVisit,
  canProcessInquiry,
  canReadInquiry,
  canReadVisit,
  canUpdateVisitStatus,
  isOpenInquiry,
  isTerminalVisit,
} from "./rules";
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
