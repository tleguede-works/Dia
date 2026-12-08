"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { fr } from "@/i18n/fr";
import { platformData } from "@/modules/platform";
import { fail, ok, type AppError, type Result } from "@/lib/errors";
import { addDays, todayIn } from "@/lib/format/dates";
import { can, scopeOf } from "@/lib/permissions";
import { siteRoutes } from "@/lib/routes";
import { clientIp, hashIp } from "@/server/ip-hash";
import { getAgencyByHost, getProperty, publicApi } from "@/server/public";
import { verifyTurnstile } from "@/server/turnstile";
import { crmData } from "./data";
import {
  INQUIRY_CONVERTIBLE_STATUSES,
  INQUIRY_TERMINAL_STATUSES,
  VISIT_ACTIVE_STATUSES,
  VISIT_TERMINAL_STATUSES,
} from "./status";
import {
  informationSchema,
  inquiryProcessSchema,
  visitCancelSchema,
  visitOutcomeSchema,
  visitRequestSchema,
  visitScheduleSchema,
  VISIT_HORIZON_DAYS,
  type VisitRequestData,
} from "./schemas";

function fieldErrors(error: z.ZodError): AppError {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { kind: "validation", fields };
}

type InquiryData = Omit<VisitRequestData, "preferredDate" | "preferredPeriod"> & {
  preferredDate: string | null;
  preferredPeriod: VisitRequestData["preferredPeriod"] | null;
};
type Parsed = Result<InquiryData>;

function parseInformation(input: unknown): Parsed {
  const parsed = informationSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  return ok({ ...parsed.data, preferredDate: null, preferredPeriod: null });
}

function parseVisit(input: unknown, today: string, lastDay: string): Parsed {
  const parsed = visitRequestSchema(today, lastDay).safeParse(input);
  return parsed.success ? ok(parsed.data) : fail(fieldErrors(parsed.error));
}

/**
 * Demande d'information (P-05) ou de visite (P-10), sans compte. Revalide tout (le navigateur ne
 * sert qu'à l'ergonomie), vérifie Turnstile, puis appelle `public_api.submit_inquiry`. En cas de
 * succès elle renvoie la destination (P-06 ou P-11) ; sinon l'erreur normalisée, et rien n'est créé.
 */
export async function submitInquiryAction(
  kind: "information" | "visit_request",
  input: unknown,
): Promise<Result<{ redirectTo: string }>> {
  const requestHeaders = await headers();
  const agency = await getAgencyByHost(requestHeaders.get("host") ?? "");
  if (!agency) return fail({ kind: "notFound" });

  const today = todayIn(agency.timezone);
  const lastDay = addDays(today, VISIT_HORIZON_DAYS);
  const parsed =
    kind === "visit_request" ? parseVisit(input, today, lastDay) : parseInformation(input);
  if (!parsed.ok) return parsed;
  const data = parsed.data;

  if (!(await verifyTurnstile(data.turnstileToken))) {
    return fail({
      kind: "validation",
      fields: { turnstileToken: fr.site.inquiry.errors.turnstile },
    });
  }

  const property = await getProperty(agency.id, data.reference);
  if (!property) return fail({ kind: "notFound" });

  const salt = process.env.IP_HASH_SALT ?? "";
  const result = await publicApi.submitInquiry({
    agencyId: agency.id,
    propertyId: property.id,
    kind,
    name: data.name,
    phone: data.phone,
    email: data.email,
    message: data.message,
    preferredDate: data.preferredDate,
    preferredPeriod: data.preferredPeriod,
    ipHash: hashIp(clientIp(requestHeaders.get("x-forwarded-for")), salt),
  });
  if (!result.ok) return result;

  // Pas de `redirect()` ici : Next rejoue la redirection sans l'hôte d'origine, et l'agence se
  // résout par l'hôte. Le navigateur navigue lui-même vers P-06 ou P-11.
  return ok({
    redirectTo:
      kind === "visit_request"
        ? siteRoutes.visitSent(property.reference, property.slug)
        : siteRoutes.questionSent(property.reference, property.slug),
  });
}

// --- Back-office (T-42) -------------------------------------------------------------------

async function backOfficeContext(agencySlug: string) {
  const session = await platformData.getSession();
  if (!session) return null;
  return platformData.getContext(session, agencySlug);
}

const forbidden = () => fail({ kind: "forbidden" as const });

/** B-22 : qualifier, refuser ou clore une demande (F.2). */
export async function processInquiryAction(
  agencySlug: string,
  inquiryId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await backOfficeContext(agencySlug);
  if (!ctx) return forbidden();
  if (!scopeOf(ctx.role, "inquiry.process")) return forbidden();
  const parsed = inquiryProcessSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const inquiry = await crmData.getInquiry(ctx, inquiryId);
  if (!inquiry) return fail({ kind: "notFound" });
  if (INQUIRY_TERMINAL_STATUSES.has(inquiry.status)) {
    return fail({ kind: "conflict" });
  }
  if (parsed.data.action === "qualify" && inquiry.status !== "new") {
    return fail({ kind: "conflict" });
  }
  return ok({ saved: true });
}

type ScheduleOptions = { inquiryId?: string; visitId?: string };

/** B-26 : programmer, convertir ou modifier une visite ; jour, heure et agent sont obligatoires. */
export async function scheduleVisitAction(
  agencySlug: string,
  input: unknown,
  options: ScheduleOptions,
): Promise<Result<{ saved: true }>> {
  const ctx = await backOfficeContext(agencySlug);
  if (!ctx) return forbidden();
  if (options.visitId ? !can(ctx.role, "visit.assign") : !can(ctx.role, "visit.create")) {
    return forbidden();
  }
  if (!options.visitId && !can(ctx.role, "visit.assign")) return forbidden();

  const parsed = visitScheduleSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  const data = parsed.data;

  const agents = await platformData.listAssignableAgents(ctx);
  if (!agents.some((agent) => agent.id === data.agentId)) {
    return fail({
      kind: "validation",
      fields: { agentId: fr.bo.visits.schedule.errors.agent },
    });
  }

  if (options.inquiryId) {
    const inquiry = await crmData.getInquiry(ctx, options.inquiryId);
    if (!inquiry) return fail({ kind: "notFound" });
    if (!INQUIRY_CONVERTIBLE_STATUSES.has(inquiry.status)) {
      return fail({ kind: "conflict" });
    }
  }

  if (options.visitId) {
    const visit = await crmData.getVisit(ctx, options.visitId);
    if (!visit) return fail({ kind: "notFound" });
    if (!VISIT_ACTIVE_STATUSES.has(visit.status)) {
      return fail({ kind: "conflict" });
    }
  }
  return ok({ saved: true });
}

/** B-29 : annuler une visite, motif obligatoire (F.3). */
export async function cancelVisitAction(
  agencySlug: string,
  visitId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await backOfficeContext(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "visit.cancel")) return forbidden();
  const parsed = visitCancelSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const visit = await crmData.getVisit(ctx, visitId);
  if (!visit) return fail({ kind: "notFound" });
  if (VISIT_TERMINAL_STATUSES.has(visit.status)) {
    return fail({ kind: "conflict" });
  }
  return ok({ saved: true });
}

/** B-67 : visite effectuée ou client absent, seulement après l'heure de la visite (F.3). */
export async function setVisitOutcomeAction(
  agencySlug: string,
  visitId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await backOfficeContext(agencySlug);
  if (!ctx) return forbidden();
  const scope = scopeOf(ctx.role, "visit.update_status");
  if (!scope) return forbidden();
  const parsed = visitOutcomeSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const visit = await crmData.getVisit(ctx, visitId);
  if (!visit) return fail({ kind: "notFound" });
  if (scope === "own" && visit.agentId !== ctx.memberId) return forbidden();
  if (!VISIT_ACTIVE_STATUSES.has(visit.status)) {
    return fail({ kind: "conflict" });
  }
  if (Date.parse(visit.startsAt) > Date.now()) return fail({ kind: "conflict" });
  return ok({ saved: true });
}
