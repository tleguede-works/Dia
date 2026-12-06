import { z, type ZodType } from "zod";
import { fr } from "@/i18n/fr";
import { normalizePhone } from "@/lib/format/phone";

// Formulaires pilotés par des définitions de champs : la définition donne le schéma zod, partagé par
// le composant (react-hook-form) et la Server Action (forms.md §Schema and Validation).
export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "radio"
  | "date"
  | "time"
  | "checkbox"
  | "phone"
  | "email"
  | "color"
  | "photos";

export type FieldOption = { value: string; label: string; hint?: string };

export type FieldDef = {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  /** Longueur maximale (texte) ou valeur maximale (nombre). */
  max?: number;
  min?: number;
  options?: readonly FieldOption[];
  hint?: string;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
};

export type FormStep = { title: string; fields: readonly FieldDef[] };

const errors = fr.defForm.errors;

function fieldSchema(def: FieldDef): ZodType {
  const required = def.required ?? false;
  const text = (base: z.ZodString) => {
    const bounded = def.max ? base.max(def.max, errors.tooLong(def.max)) : base;
    return required ? bounded.min(1, errors.required) : bounded;
  };
  switch (def.kind) {
    case "checkbox":
      return required ? z.literal(true, { error: errors.required }) : z.boolean();
    case "number":
      return z
        .string()
        .trim()
        .refine(
          (value) =>
            (required ? value !== "" : true) &&
            (value === "" ||
              (Number.isFinite(Number(value)) &&
                Number(value) >= (def.min ?? 0) &&
                Number(value) <= (def.max ?? Number.MAX_SAFE_INTEGER))),
          errors.number,
        );
    case "email":
      return text(z.string().trim().toLowerCase()).refine(
        (value) => value === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value),
        errors.email,
      );
    case "phone":
      return text(z.string().trim()).refine(
        (value) => value === "" || normalizePhone(value) !== null,
        errors.phone,
      );
    case "color":
      return z.string().regex(/^#[0-9A-Fa-f]{6}$/, errors.color);
    case "photos":
      return z
        .number()
        .int()
        .min(required ? (def.min ?? 1) : 0, errors.photos(def.min ?? 1));
    case "select":
    case "radio":
      return z
        .string()
        .refine(
          (value) =>
            (required ? value !== "" : true) &&
            (value === "" || (def.options ?? []).some((o) => o.value === value)),
          errors.choice,
        );
    default:
      return text(z.string().trim());
  }
}

/** Schéma zod d'un formulaire : un objet dont chaque clé est un champ de la définition. */
export function schemaFromFields(defs: readonly FieldDef[]) {
  return z.object(Object.fromEntries(defs.map((def) => [def.name, fieldSchema(def)])));
}

export const allFields = (steps: readonly FormStep[]): FieldDef[] =>
  steps.flatMap((step) => [...step.fields]);

/** Valeur initiale d'un champ selon son genre. */
export function emptyValue(def: FieldDef): string | boolean | number {
  if (def.kind === "checkbox") return false;
  if (def.kind === "photos") return 0;
  if (def.kind === "color") return "#1F5C4D";
  return "";
}

/** Erreurs d'un échec de validation → { champ: message } (une seule par champ). */
export function fieldMessages(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return fields;
}
