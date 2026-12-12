"use server";

import { fail } from "@/lib/errors";
import { allFields, type FieldOption } from "@/lib/forms/fields";
import { fr } from "@/i18n/fr";
import { catalogData } from "@/modules/catalog";
import { guard } from "@/server/guard";
import { runForm, type FormOutcome } from "@/server/run-form";
import { assignableAgents } from "./agents";
import { crmData } from "./data";
import { cancelVisitSteps, visitCreateSteps, visitScheduleSteps, visitStatusSteps } from "./forms";
import { canAssignVisit, canCancelVisit, canUpdateVisitStatus } from "./rules";

/**
 * B-26 (créer) : une visite pour un contact et un bien de l'agence. Le bien doit être publié : un
 * bien réservé ne reçoit plus de nouvelle visite (F.1).
 */
export async function createVisit(agency: string, input: unknown): Promise<FormOutcome> {
  const allowed = await guard(agency, "visit.create");
  if (!allowed.ok) return allowed;
  const ctx = allowed.data;
  const [contacts, properties, agents] = await Promise.all([
    crmData.listContacts(ctx, {}),
    catalogData.listProperties(ctx, { page: 1 }),
    assignableAgents(ctx),
  ]);
  if (agents.length === 0) return fail({ kind: "conflict" });

  const contactChoices: FieldOption[] = contacts
    .filter((contact) => !contact.anonymized)
    .map((contact) => ({
      value: contact.id,
      label: contact.phone ? `${contact.name} · ${contact.phone}` : contact.name,
    }));
  const propertyChoices: FieldOption[] = properties.items
    .filter((property) => property.status === "published")
    .map((property) => ({
      value: property.id,
      label: `${property.reference} · ${property.title}`,
    }));

  return runForm({
    agency,
    permission: "visit.create",
    input,
    fields: allFields(
      visitCreateSteps({ contacts: contactChoices, properties: propertyChoices, agents }),
    ),
    redirectTo: (current) => `/${current.agency.slug}/visites`,
  });
}

/**
 * B-26 (modifier la date et l'agent). Une visite terminale ne bouge plus (F.3) ; le serveur relit la
 * visite, car la page ne prouve rien.
 */
export async function updateVisit(
  agency: string,
  visitId: string,
  input: unknown,
): Promise<FormOutcome> {
  const allowed = await guard(agency, "visit.assign");
  if (!allowed.ok) return allowed;
  const visit = await crmData.getVisit(allowed.data, visitId);
  if (!visit) return fail({ kind: "notFound" });
  if (!canAssignVisit(allowed.data, visit)) return fail({ kind: "forbidden" });

  const agents = await assignableAgents(allowed.data);
  if (agents.length === 0) return fail({ kind: "conflict" });

  return runForm({
    agency,
    permission: "visit.assign",
    input,
    fields: allFields(visitScheduleSteps({ agents })),
    redirectTo: (ctx) => `/${ctx.agency.slug}/visites/${visitId}`,
  });
}

/** B-29 : annuler avec un motif obligatoire (F.3). Une visite terminale ne s'annule plus. */
export async function cancelVisit(
  agency: string,
  visitId: string,
  input: unknown,
): Promise<FormOutcome> {
  const allowed = await guard(agency, "visit.cancel");
  if (!allowed.ok) return allowed;
  const visit = await crmData.getVisit(allowed.data, visitId);
  if (!visit) return fail({ kind: "notFound" });
  if (!canCancelVisit(allowed.data, visit)) return fail({ kind: "forbidden" });

  return runForm({
    agency,
    permission: "visit.cancel",
    input,
    fields: allFields(cancelVisitSteps()),
    redirectTo: (ctx) => `/${ctx.agency.slug}/visites/${visitId}`,
  });
}

/**
 * B-67 : effectuée ou client absent, seulement après l'heure de la visite (F.3). La comparaison se
 * fait ici, pas seulement par le bouton masqué de l'écran.
 */
export async function setVisitStatus(
  agency: string,
  visitId: string,
  input: unknown,
): Promise<FormOutcome> {
  const allowed = await guard(agency, "visit.update_status");
  if (!allowed.ok) return allowed;
  const visit = await crmData.getVisit(allowed.data, visitId);
  if (!visit) return fail({ kind: "notFound" });
  if (!canUpdateVisitStatus(allowed.data, visit)) return fail({ kind: "forbidden" });
  if (Date.parse(visit.startsAt) > Date.now()) {
    return fail({
      kind: "validation",
      fields: { outcome: fr.bo.visits.status.notStarted },
    });
  }

  return runForm({
    agency,
    permission: "visit.update_status",
    input,
    fields: allFields(visitStatusSteps()),
    redirectTo: (ctx) => `/${ctx.agency.slug}/visites/${visitId}`,
  });
}
