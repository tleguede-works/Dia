import type { FormStep } from "@/lib/forms/fields";
import { fr } from "@/i18n/fr";
import type { FeatureItem, NeighborhoodItem, TypeItem } from "./types";

// Limites de H.10 : titre 120, description 5 000. Photos : 3 au moins pour publier (H.4).
export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 5000;
const MONTHS_MAX = 24;

export type PropertyFormLists = {
  types: TypeItem[];
  neighborhoods: NeighborhoodItem[];
  features: FeatureItem[];
  canSeeAddress: boolean;
};

/** Assistant de bien en 5 étapes (B-12, B-13) : informations, conditions, caractéristiques, photos, localisation. */
export function propertySteps(lists: PropertyFormLists): FormStep[] {
  const t = fr.bo.properties.form;
  return [
    {
      title: t.steps.info,
      fields: [
        { name: "title", label: t.title, kind: "text", required: true, max: TITLE_MAX },
        {
          name: "transaction",
          label: t.transaction,
          kind: "radio",
          required: true,
          options: [
            { value: "rent", label: fr.labels.transaction.rent },
            { value: "sale", label: fr.labels.transaction.sale },
          ],
        },
        {
          name: "propertyType",
          label: t.type,
          kind: "select",
          required: true,
          options: lists.types
            .filter((x) => x.isActive)
            .map((x) => ({ value: x.id, label: x.name })),
        },
        {
          name: "neighborhood",
          label: t.neighborhood,
          kind: "select",
          required: true,
          options: lists.neighborhoods
            .filter((x) => x.isActive)
            .map((x) => ({ value: x.id, label: x.name })),
        },
        { name: "price", label: t.price, kind: "number", required: true, min: 1, suffix: "FCFA" },
        {
          name: "period",
          label: t.period,
          kind: "select",
          required: true,
          options: [
            { value: "month", label: "Par mois" },
            { value: "year", label: "Par an" },
            { value: "once", label: "Prix unique" },
          ],
        },
        { name: "description", label: t.description, kind: "textarea", max: DESCRIPTION_MAX },
      ],
    },
    {
      title: t.steps.conditions,
      fields: [
        {
          name: "advanceMonths",
          label: t.advance,
          kind: "number",
          max: MONTHS_MAX,
          suffix: "mois",
        },
        {
          name: "depositMonths",
          label: t.deposit,
          kind: "number",
          max: MONTHS_MAX,
          suffix: "mois",
        },
        {
          name: "commissionKind",
          label: t.commissionKind,
          kind: "select",
          options: [
            { value: "none", label: "Aucun frais d'agence" },
            { value: "months", label: "En mois de loyer" },
            { value: "percent", label: "En pourcentage" },
            { value: "amount", label: "Montant fixe" },
          ],
        },
        { name: "commissionValue", label: t.commissionValue, kind: "number" },
        {
          name: "visitFee",
          label: t.visitFee,
          kind: "number",
          suffix: "FCFA",
          hint: t.visitFeeHint,
        },
      ],
    },
    {
      title: t.steps.features,
      fields: lists.features
        .filter((f) => f.isActive)
        .map((f) => ({
          name: `feature_${f.id}`,
          label: f.unit ? `${f.name} (${f.unit})` : f.name,
          kind:
            f.valueType === "bool"
              ? ("checkbox" as const)
              : f.valueType === "number"
                ? ("number" as const)
                : ("text" as const),
        })),
    },
    {
      title: t.steps.photos,
      fields: [{ name: "photos", label: t.photos, kind: "photos", hint: t.photosHint }],
    },
    {
      title: t.steps.location,
      fields: [
        { name: "landmark", label: t.landmark, kind: "text", max: 200, hint: t.landmarkHint },
        ...(lists.canSeeAddress
          ? [
              {
                name: "exactAddress",
                label: t.exactAddress,
                kind: "text" as const,
                max: 300,
                hint: t.exactAddressHint,
              },
              { name: "accessNotes", label: t.accessNotes, kind: "textarea" as const, max: 500 },
            ]
          : []),
      ],
    },
  ];
}

export const featureSteps = (maxFeatured: number): FormStep[] => [
  {
    title: fr.bo.properties.feature.title,
    fields: [
      {
        name: "until",
        label: fr.bo.properties.feature.until,
        kind: "date",
        required: true,
        hint: fr.bo.properties.feature.hint(maxFeatured),
      },
    ],
  },
];

export const confirmSteps = (): FormStep[] => [
  {
    title: fr.bo.properties.confirm.title,
    fields: [
      {
        name: "outcome",
        label: fr.bo.properties.confirm.legend,
        kind: "radio",
        required: true,
        options: [
          {
            value: "available",
            label: fr.bo.properties.confirm.available,
            hint: fr.bo.properties.confirm.availableHint,
          },
          { value: "reserved", label: fr.labels.property.reserved.label },
          { value: "rented", label: fr.labels.property.rented.label },
          { value: "sold", label: fr.labels.property.sold.label },
          { value: "archived", label: fr.labels.property.archived.label },
        ],
      },
    ],
  },
];
