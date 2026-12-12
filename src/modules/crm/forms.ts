import type { FieldOption, FormStep } from "@/lib/forms/fields";
import { fr } from "@/i18n/fr";

// Définitions des formulaires du module crm : le formulaire (DefForm) et la Server Action lisent les
// mêmes champs, donc le même schéma zod (forms.md §Schema and Validation).

/** Motifs d'annulation d'une visite au MVP (F.3) : le paiement n'existe pas encore (v1). */
const CANCEL_REASONS = [
  "visitor_request",
  "visitor_late",
  "agency",
  "agent_absent",
  "property_unavailable",
  "other",
] as const;

export type VisitScheduleLists = { agents: FieldOption[] };

/** B-26 (créer, convertir, modifier) : date, heure et agent obligatoires (F.3). */
export function visitScheduleSteps(lists: VisitScheduleLists): FormStep[] {
  const t = fr.bo.visits.form;
  return [
    {
      title: t.submit,
      fields: [
        { name: "date", label: t.date, kind: "date", required: true },
        { name: "time", label: t.time, kind: "time", required: true },
        { name: "agent", label: t.agent, kind: "select", required: true, options: lists.agents },
      ],
    },
  ];
}

export type VisitCreateLists = VisitScheduleLists & {
  contacts: FieldOption[];
  properties: FieldOption[];
};

/** Création depuis une fiche contact (B-31) : le bien et le contact se choisissent. */
export function visitCreateSteps(lists: VisitCreateLists): FormStep[] {
  const t = fr.bo.visits.form;
  return [
    {
      title: t.createTitle,
      fields: [
        {
          name: "contact",
          label: t.contact,
          kind: "select",
          required: true,
          options: lists.contacts,
        },
        {
          name: "property",
          label: t.property,
          kind: "select",
          required: true,
          options: lists.properties,
        },
        ...visitScheduleSteps(lists)[0]!.fields,
      ],
    },
  ];
}

/** B-22 : qualifier, refuser ou clore une demande (F.2). Le motif n'est obligatoire que pour un refus. */
export function inquirySteps(refusalRequired: boolean): FormStep[] {
  const t = fr.bo.inquiries.form;
  return [
    {
      title: t.title,
      fields: [
        {
          name: "outcome",
          label: t.legend,
          kind: "radio",
          required: true,
          options: [
            { value: "qualified", label: t.qualify, hint: t.qualifyHint },
            { value: "refused", label: t.refuse, hint: t.refuseHint },
            { value: "closed", label: t.close, hint: t.closeHint },
          ],
        },
        {
          name: "reason",
          label: t.reason,
          kind: "textarea",
          required: refusalRequired,
          hint: t.reasonHint,
        },
      ],
    },
  ];
}

/** B-29 : le motif d'annulation est obligatoire (F.3). */
export function cancelVisitSteps(): FormStep[] {
  const t = fr.bo.visits.cancel;
  return [
    {
      title: t.title,
      fields: [
        {
          name: "reason",
          label: t.legend,
          kind: "radio",
          required: true,
          options: CANCEL_REASONS.map((value) => ({
            value,
            label: fr.labels.cancelReason[value],
          })),
        },
        { name: "note", label: t.note, kind: "textarea" },
      ],
    },
  ];
}

/** B-67 : effectuée ou client absent, seulement après l'heure de la visite (F.3). */
export function visitStatusSteps(): FormStep[] {
  const t = fr.bo.visits.status;
  return [
    {
      title: t.title,
      fields: [
        {
          name: "outcome",
          label: t.legend,
          kind: "radio",
          required: true,
          options: [
            { value: "done", label: t.done, hint: t.doneHint },
            { value: "no_show", label: t.noShow, hint: t.noShowHint },
          ],
        },
      ],
    },
  ];
}
