import { z } from "zod";
import { fr } from "@/i18n/fr";

// Schémas du catalogue et des quartiers (B-38, B-40, B-42), partagés par le composant et l'action.
const catalog = fr.bo.catalog;

export const TYPE_NAME_MAX = 40;
export const FEATURE_NAME_MAX = 40;
export const NEIGHBORHOOD_NAME_MAX = 60;
export const UNIT_MAX = 20;

const name = (max: number, message: string) => z.string().trim().min(2, message).max(max, message);

export const typeSchema = z.object({
  name: name(TYPE_NAME_MAX, catalog.types.form.errors.name),
  icon: z.string().min(1, catalog.types.form.errors.icon),
  isActive: z.boolean(),
});

export const FEATURE_VALUE_TYPES = ["bool", "number", "text"] as const;
export const FEATURE_CATEGORIES = ["interior", "exterior", "security", "documents"] as const;

export const featureSchema = z.object({
  name: name(FEATURE_NAME_MAX, catalog.features.form.errors.name),
  icon: z.string().min(1, catalog.features.form.errors.icon),
  valueType: z.enum(FEATURE_VALUE_TYPES, { error: catalog.features.form.errors.valueType }),
  unit: z
    .string()
    .trim()
    .max(UNIT_MAX, catalog.features.form.errors.unit)
    .transform((value) => (value === "" ? null : value)),
  category: z.enum(FEATURE_CATEGORIES, { error: catalog.features.form.errors.category }),
  isFilterable: z.boolean(),
  isActive: z.boolean(),
});

export const neighborhoodSchema = z.object({
  name: name(NEIGHBORHOOD_NAME_MAX, catalog.neighborhoods.form.errors.name),
  isActive: z.boolean(),
});

export type TypeInput = z.input<typeof typeSchema>;
export type FeatureInput = z.input<typeof featureSchema>;
export type NeighborhoodInput = z.input<typeof neighborhoodSchema>;
