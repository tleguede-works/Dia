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
