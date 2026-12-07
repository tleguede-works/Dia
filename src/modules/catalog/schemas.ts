import { z } from "zod";
import { fr } from "@/i18n/fr";

// Schémas des formulaires du module catalog (B-12 à B-16), partagés par le composant et la Server
// Action : un seul schéma, deux validations (forms.md §Schema and Validation).
const text = fr.bo.properties.form.errors;
const archiveText = fr.bo.properties.archive.errors;

export const TITLE_MIN = 5;
export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 5000;
export const LANDMARK_MAX = 120;
export const ADDRESS_MAX = 200;
export const ACCESS_NOTES_MAX = 500;
export const MONTHS_MAX = 12;
export const MAX_PHOTOS = 30;

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? null : value));

const optionalMonths = z
  .string()
  .trim()
  .refine((value) => value === "" || (/^\d{1,2}$/.test(value) && Number(value) <= MONTHS_MAX), {
    message: text.months,
  })
  .transform((value) => (value === "" ? null : Number(value)));

const price = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d+$/.test(value), text.price)
  .transform((value) => (value === "" ? null : Number(value)))
  .refine((value) => value === null || value > 0, text.price);

/** B-12 et B-13 : les cinq étapes de l'assistant, validées ensemble avant l'enregistrement. */
export const propertySchema = z.object({
  title: z.string().trim().min(TITLE_MIN, text.title).max(TITLE_MAX, text.title),
  transaction: z.enum(["rent", "sale"], { error: text.transaction }),
  typeId: z.string().min(1, text.type),
  neighborhoodId: z.string().min(1, text.neighborhood),
  price,
  period: z.enum(["month", "year", "once"], { error: text.period }),
  description: optionalText(DESCRIPTION_MAX, text.description),
  advanceMonths: optionalMonths,
  depositMonths: optionalMonths,
  featureIds: z.array(z.string()).default([]),
  photoCount: z.coerce
    .number()
    .int()
    .min(0, text.photos)
    .max(MAX_PHOTOS, text.photosMax(MAX_PHOTOS)),
  landmark: optionalText(LANDMARK_MAX, text.landmark),
  address: optionalText(ADDRESS_MAX, text.address),
  accessNotes: optionalText(ACCESS_NOTES_MAX, text.accessNotes),
});

/** B-14 : une date de fin de mise en avant (H.6). La date passée est refusée par l'action. */
export const featurePropertySchema = z.object({
  until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, fr.bo.properties.feature.errors.until),
});

/** B-16 : confirmation de disponibilité, avec un repère facultatif. */
export const confirmPropertySchema = z.object({
  note: z
    .string()
    .trim()
    .max(ACCESS_NOTES_MAX, text.accessNotes)
    .optional()
    .transform((value) => (value === undefined || value === "" ? null : value)),
});

/** B-11 : archivage, motif obligatoire (F.1). */
export const archivePropertySchema = z.object({
  reason: z.enum(["rented", "sold", "unavailable", "other"], {
    error: archiveText.reason,
  }),
});

export type PropertyInput = z.input<typeof propertySchema>;
export type PropertyData = z.output<typeof propertySchema>;
export type FeaturePropertyInput = z.input<typeof featurePropertySchema>;
export type ConfirmPropertyInput = z.input<typeof confirmPropertySchema>;
export type ArchivePropertyInput = z.input<typeof archivePropertySchema>;
