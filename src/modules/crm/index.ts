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
  cancelVisitAction,
  processInquiryAction,
  scheduleVisitAction,
  setVisitOutcomeAction,
} from "./actions";
export {
  anonymizeContactAction,
  saveContactAction,
  updateContactStageAction,
  type ContactSaveData,
} from "./contact-actions";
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
export {
  INQUIRY_PROCESS_ACTIONS,
  NOTE_MAX,
  VISIT_CANCEL_REASONS,
  VISIT_OUTCOMES,
  inquiryProcessSchema,
  visitCancelSchema,
  visitOutcomeSchema,
  visitScheduleSchema,
  type InquiryProcessInput,
  type VisitCancelInput,
  type VisitOutcomeInput,
  type VisitScheduleInput,
} from "./schemas";
export {
  CONTACT_STAGES,
  anonymizeContactSchema,
  contactSchema,
  contactStageSchema,
  type AnonymizeContactInput,
  type ContactInput,
  type ContactStageInput,
} from "./schemas";
export { InquiryForm, type InquiryFormProps } from "./components/InquiryForm";
export { InquiryProcessForm, type InquiryProcessFormProps } from "./components/InquiryProcessForm";
export { VisitForm, type VisitFormDefaults, type VisitFormProps } from "./components/VisitForm";
export { CancelVisitForm, type CancelVisitFormProps } from "./components/CancelVisitForm";
export { VisitOutcomeForm, type VisitOutcomeFormProps } from "./components/VisitOutcomeForm";
export {
  INQUIRY_CONVERTIBLE_STATUSES,
  INQUIRY_STATUSES,
  INQUIRY_TERMINAL_STATUSES,
  VISIT_ACTIVE_STATUSES,
  VISIT_TERMINAL_STATUSES,
} from "./status";
export {
  ContactForm,
  type ContactFormDefaults,
  type ContactFormProps,
} from "./components/ContactForm";
export { ContactStageForm, type ContactStageFormProps } from "./components/ContactStageForm";
export {
  AnonymizeContactForm,
  type AnonymizeContactFormProps,
} from "./components/AnonymizeContactForm";
