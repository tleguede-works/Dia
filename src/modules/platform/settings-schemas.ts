import { z } from "zod";
import { fr } from "@/i18n/fr";
import { normalizePhone } from "@/lib/format/phone";

const text = fr.bo.settings;
export const LEGAL_MAX = 20_000;

const phone = z
  .string()
  .trim()
  .transform((value, ctx) => {
    if (value === "") return null;
    const e164 = normalizePhone(value);
    if (!e164) ctx.addIssue({ code: "custom", message: text.identity.errors.phone });
    return e164 ?? z.NEVER;
  });

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? null : value));

/** B-53 : identité et marque de l'agence (BO-12, PUB-11). */
export const identitySchema = z.object({
  name: z.string().trim().min(2, text.identity.errors.name).max(80, text.identity.errors.name),
  primaryColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, text.identity.errors.colorInvalid),
  phone: phone,
  whatsapp: phone,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200, text.identity.errors.email)
    .refine(
      (value) => value === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value),
      text.identity.errors.email,
    )
    .transform((value) => (value === "" ? null : value)),
  address: optionalText(200, text.identity.errors.address),
  openingHours: optionalText(200, text.identity.errors.openingHours),
});

export const VISIT_MODES = ["contact_only", "on_request"] as const;

const integer = (message: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((value) => /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max, {
      message,
    })
    .transform(Number);

/** B-55 : mode de visite, frais, délai de réponse et minimum de photos (BO-12, VIS-02, VIS-10). */
export const visitSettingsSchema = z.object({
  mode: z.enum(VISIT_MODES, { error: text.visits.errors.mode }),
  fee: integer(text.visits.errors.fee, 0, 1_000_000),
  responseDelay: integer(text.visits.errors.responseDelay, 1, 168),
  minPhotos: integer(text.visits.errors.minPhotos, 1, 10),
});

const legalBody = z
  .string()
  .trim()
  .max(LEGAL_MAX, text.legal.errors.body)
  .transform((value) => (value === "" ? null : value));

/** B-56 : textes légaux de l'agence ; vide = texte par défaut de la plateforme (PUB-15). */
export const legalTextsSchema = z.object({
  legal_notice: legalBody,
  privacy: legalBody,
  terms: legalBody,
});

export type IdentityInput = z.input<typeof identitySchema>;
export type VisitSettingsInput = z.input<typeof visitSettingsSchema>;
export type LegalTextsInput = z.input<typeof legalTextsSchema>;
