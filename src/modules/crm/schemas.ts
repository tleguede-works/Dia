import { z } from "zod";
import { fr } from "@/i18n/fr";
import { normalizePhone } from "@/lib/format/phone";

// Un schéma par formulaire public, partagé par le composant (react-hook-form) et la Server Action
// (forms.md §Schema and Validation) : un seul schéma, deux validations.
const text = fr.site.inquiry.errors;

export const NAME_MIN = 2;
export const NAME_MAX = 80;
export const MESSAGE_MAX = 1000;
export const VISIT_HORIZON_DAYS = 30;
export const DAY_PERIODS = ["morning", "afternoon", "any"] as const;

const base = {
  reference: z.string().min(1),
  name: z.string().trim().min(NAME_MIN, text.name).max(NAME_MAX, text.name),
  // Normalisé en E.164 avant d'écrire ; « 90 00 00 00 » est accepté (H.10).
  phone: z.string().transform((value, ctx) => {
    const e164 = normalizePhone(value);
    if (!e164) ctx.addIssue({ code: "custom", message: text.phone });
    return e164 ?? z.NEVER;
  }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200, text.email)
    .refine((value) => value === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value), text.email)
    .transform((value) => (value === "" ? null : value)),
  message: z
    .string()
    .trim()
    .max(MESSAGE_MAX, text.message)
    .transform((value) => (value === "" ? null : value)),
  consent: z.literal(true, { error: text.consent }),
  turnstileToken: z.string().min(1, text.turnstile),
};

export const informationSchema = z.object(base);

/** `today` : aujourd'hui dans le fuseau de l'agence (AAAA-MM-JJ) ; le jour va de aujourd'hui à J+30 (PUB-07). */
export function visitRequestSchema(today: string, lastDay: string) {
  return z.object({
    ...base,
    preferredDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, text.date)
      .refine((day) => day >= today && day <= lastDay, text.date),
    preferredPeriod: z.enum(DAY_PERIODS, { error: text.period }),
  });
}

export type InformationInput = z.input<typeof informationSchema>;
export type InformationData = z.output<typeof informationSchema>;
export type VisitRequestInput = z.input<ReturnType<typeof visitRequestSchema>>;
export type VisitRequestData = z.output<ReturnType<typeof visitRequestSchema>>;

// Schémas du back-office (B-22, B-26, B-29, B-67), partagés par le composant et la Server Action.
const processText = fr.bo.inquiries.process.errors;
const scheduleText = fr.bo.visits.schedule.errors;
const cancelText = fr.bo.visits.cancel.errors;
const outcomeText = fr.bo.visits.outcome.errors;
export const NOTE_MAX = 500;

const optionalNote = (message: string) =>
  z
    .string()
    .trim()
    .max(NOTE_MAX, message)
    .optional()
    .transform((value) => (value === undefined || value === "" ? null : value));

export const INQUIRY_PROCESS_ACTIONS = ["qualify", "refuse", "close"] as const;

/** B-22 : qualifier, refuser (motif obligatoire) ou clore une demande (F.2). */
export const inquiryProcessSchema = z
  .object({
    action: z.enum(INQUIRY_PROCESS_ACTIONS, { error: processText.action }),
    reason: optionalNote(processText.reason),
  })
  .superRefine((value, ctx) => {
    if (value.action === "refuse" && !value.reason) {
      ctx.addIssue({ code: "custom", path: ["reason"], message: processText.reason });
    }
  });

/** B-26 : jour, heure et agent obligatoires (F.3). */
export const visitScheduleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, scheduleText.date),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, scheduleText.time),
  agentId: z.string().min(1, scheduleText.agent),
  note: optionalNote(scheduleText.note),
});

export const VISIT_CANCEL_REASONS = [
  "visitor_request",
  "visitor_late",
  "agency",
  "agent_absent",
  "property_unavailable",
  "other",
] as const;

/** B-29 : motif d'annulation obligatoire (F.3). */
export const visitCancelSchema = z.object({
  reason: z.enum(VISIT_CANCEL_REASONS, { error: cancelText.reason }),
  note: optionalNote(cancelText.note),
});

export const VISIT_OUTCOMES = ["done", "no_show"] as const;

/** B-67 : résultat d'une visite, seulement après son heure (F.3). */
export const visitOutcomeSchema = z.object({
  outcome: z.enum(VISIT_OUTCOMES, { error: outcomeText.outcome }),
});

export type InquiryProcessInput = z.input<typeof inquiryProcessSchema>;
export type VisitScheduleInput = z.input<typeof visitScheduleSchema>;
export type VisitCancelInput = z.input<typeof visitCancelSchema>;
export type VisitOutcomeInput = z.input<typeof visitOutcomeSchema>;

// Schémas des contacts (B-32, B-33, B-66).
const contactText = fr.bo.contacts;
export const CONTACT_NAME_MAX = 80;
export const CONTACT_NOTE_MAX = 1000;

export const CONTACT_STAGES = [
  "new",
  "visit_scheduled",
  "visited",
  "negotiating",
  "won",
  "lost",
] as const;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, contactText.form.errors.name)
    .max(CONTACT_NAME_MAX, contactText.form.errors.name),
  // Même normalisation que les formulaires publics : « 90 00 00 00 » est accepté (H.10).
  phone: z.string().transform((value, ctx) => {
    const e164 = normalizePhone(value);
    if (!e164) ctx.addIssue({ code: "custom", message: contactText.form.errors.phone });
    return e164 ?? z.NEVER;
  }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200, contactText.form.errors.email)
    .refine(
      (value) => value === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value),
      contactText.form.errors.email,
    )
    .transform((value) => (value === "" ? null : value)),
});

/** B-33 : au moins une étape ou une note (F.5). */
export const contactStageSchema = z
  .object({
    stage: z.enum(CONTACT_STAGES).optional(),
    note: z
      .string()
      .trim()
      .max(CONTACT_NOTE_MAX, contactText.stage.errors.note)
      .optional()
      .transform((value) => (value === undefined || value === "" ? null : value)),
  })
  .refine((value) => value.stage !== undefined || value.note !== null, {
    path: ["stage"],
    message: contactText.stage.errors.selection,
  });

/** B-66 : anonymisation irréversible, confirmation explicite (H.5). */
export const anonymizeContactSchema = z.object({
  confirm: z.literal(true, { error: contactText.anonymize.errors.confirm }),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactStageInput = z.input<typeof contactStageSchema>;
export type AnonymizeContactInput = z.input<typeof anonymizeContactSchema>;
