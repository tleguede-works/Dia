"use server";

import { fail } from "@/lib/errors";
import { allFields } from "@/lib/forms/fields";
import { guard } from "@/server/guard";
import { runForm, type FormOutcome } from "@/server/run-form";
import { assignableAgents } from "./agents";
import { crmData } from "./data";
import { inquirySteps, visitScheduleSteps } from "./forms";
import { canProcessInquiry, isOpenInquiry } from "./rules";

/**
 * B-22 : qualifier, refuser ou clore. Le serveur revérifie `inquiry.process`, la portée « siennes »
 * et l'état de la demande (F.2) ; le motif est exigé pour un refus, ici et non seulement dans le
 * formulaire.
 */
export async function processInquiry(
  agency: string,
  inquiryId: string,
  input: unknown,
): Promise<FormOutcome> {
  const allowed = await guard(agency, "inquiry.process");
  if (!allowed.ok) return allowed;
  const inquiry = await crmData.getInquiry(allowed.data, inquiryId);
  if (!inquiry) return fail({ kind: "notFound" });
  if (!canProcessInquiry(allowed.data, inquiry)) return fail({ kind: "forbidden" });

  const outcome = (input as { outcome?: unknown } | null)?.outcome;
  return runForm({
    agency,
    permission: "inquiry.process",
    input,
    fields: allFields(inquirySteps(outcome === "refused")),
    redirectTo: (ctx) => `/${ctx.agency.slug}/demandes/${inquiryId}`,
  });
}

/**
 * B-26 depuis B-21 : convertir une demande en visite. Un agent n'a pas `visit.create` et ne
 * convertit donc jamais (G.2) ; seule une demande ouverte se convertit (F.2).
 */
export async function convertInquiry(
  agency: string,
  inquiryId: string,
  input: unknown,
): Promise<FormOutcome> {
  const allowed = await guard(agency, "visit.create");
  if (!allowed.ok) return allowed;
  const inquiry = await crmData.getInquiry(allowed.data, inquiryId);
  if (!inquiry) return fail({ kind: "notFound" });
  if (!isOpenInquiry(inquiry)) return fail({ kind: "conflict" });

  const agents = await assignableAgents(allowed.data);
  if (agents.length === 0) return fail({ kind: "conflict" });

  return runForm({
    agency,
    permission: "visit.create",
    input,
    fields: allFields(visitScheduleSteps({ agents })),
    redirectTo: (ctx) => `/${ctx.agency.slug}/demandes/${inquiryId}`,
  });
}
