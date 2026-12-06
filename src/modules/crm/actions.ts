"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { fr } from "@/i18n/fr";
import { fail, ok, type AppError, type Result } from "@/lib/errors";
import { addDays, todayIn } from "@/lib/format/dates";
import { siteRoutes } from "@/lib/routes";
import { clientIp, hashIp } from "@/server/ip-hash";
import { getAgencyByHost, getProperty, publicApi } from "@/server/public";
import { verifyTurnstile } from "@/server/turnstile";
import {
  informationSchema,
  visitRequestSchema,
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
