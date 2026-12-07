"use server";

import { z } from "zod";
import { fr } from "@/i18n/fr";
import { fail, ok, type AppError, type Result } from "@/lib/errors";
import { todayIn } from "@/lib/format/dates";
import { can, scopeOf } from "@/lib/permissions";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { platformData, type Ctx } from "@/modules/platform";
import { catalogData } from "./data";
import {
  archivePropertySchema,
  confirmPropertySchema,
  featurePropertySchema,
  propertySchema,
} from "./schemas";

const text = fr.bo.properties;

function fieldErrors(error: z.ZodError): AppError {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { kind: "validation", fields };
}

async function contextFor(agencySlug: string): Promise<Ctx | null> {
  const session = await platformData.getSession();
  if (!session) return null;
  return platformData.getContext(session, agencySlug);
}

const forbidden = () => fail({ kind: "forbidden" as const });

type SaveOptions = { id?: string; publish: boolean };

/**
 * B-12 et B-13 : enregistre l'assistant. En E6 rien n'est écrit : l'action valide comme le serveur
 * et renvoie un succès de démonstration ; le branchement réel arrive en E7.
 */
export async function savePropertyAction(
  agencySlug: string,
  input: unknown,
  options: SaveOptions,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  const permission = options.id ? "property.update" : "property.create";
  if (!can(ctx.role, permission)) return forbidden();
  if (options.publish && !can(ctx.role, "property.publish")) return forbidden();

  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  const data = parsed.data;

  if (options.publish) {
    const settings = await platformData.getSettings(ctx);
    const fields: Record<string, string> = {};
    if (data.price === null) fields.price = text.detail.missingPrice;
    if (data.photoCount < settings.minPhotos) {
      fields.photoCount = text.detail.missingPhotos(settings.minPhotos);
    }
    if (!data.typeId) fields.typeId = text.detail.missingType;
    if (!data.neighborhoodId) fields.neighborhoodId = text.detail.missingNeighborhood;
    if (Object.keys(fields).length) return fail({ kind: "validation", fields });
  }
  return ok({ saved: true });
}

/** B-11 : publier un brouillon, avec les conditions de F.1 revérifiées côté serveur. */
export async function publishPropertyAction(
  agencySlug: string,
  propertyId: string,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "property.publish")) return forbidden();
  const property = await catalogData.getProperty(ctx, propertyId);
  if (!property) return fail({ kind: "notFound" });
  const settings = await platformData.getSettings(ctx);
  const fields: Record<string, string> = {};
  if (property.price === null) fields.price = text.detail.missingPrice;
  if (property.photoCount < settings.minPhotos) {
    fields.photoCount = text.detail.missingPhotos(settings.minPhotos);
  }
  if (!property.typeName) fields.typeId = text.detail.missingType;
  if (!property.neighborhoodName) fields.neighborhoodId = text.detail.missingNeighborhood;
  if (Object.keys(fields).length) return fail({ kind: "validation", fields });
  return ok({ saved: true });
}

/** B-11 : archiver, motif obligatoire (F.1). */
export async function archivePropertyAction(
  agencySlug: string,
  propertyId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "property.archive")) return forbidden();
  const parsed = archivePropertySchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  const property = await catalogData.getProperty(ctx, propertyId);
  return property ? ok({ saved: true }) : fail({ kind: "notFound" });
}

/** B-14 : mettre en avant jusqu'à une date, dans la limite de `max_featured` (H.6). */
export async function featurePropertyAction(
  agencySlug: string,
  propertyId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "property.feature")) return forbidden();
  const parsed = featurePropertySchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const property = await catalogData.getProperty(ctx, propertyId);
  if (!property) return fail({ kind: "notFound" });
  const [settings, counts] = await Promise.all([
    platformData.getSettings(ctx),
    catalogData.getCounts(ctx),
  ]);
  if (parsed.data.until < todayIn(settings.timezone)) {
    return fail({ kind: "validation", fields: { until: text.feature.errors.until } });
  }
  if (!property.isFeatured && counts.featured >= settings.maxFeatured) {
    return fail({
      kind: "validation",
      fields: { until: text.feature.limit(settings.maxFeatured) },
    });
  }
  return ok({ saved: true });
}

/** B-16 : confirmer la disponibilité (BO-05), sur un bien publié ou réservé, dans la portée permise. */
export async function confirmPropertyAction(
  agencySlug: string,
  propertyId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  const scope = scopeOf(ctx.role, "property.confirm");
  if (!scope) return forbidden();
  const parsed = confirmPropertySchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const property = await catalogData.getProperty(ctx, propertyId);
  if (!property) return fail({ kind: "notFound" });
  if (scope === "own" && property.agentId !== ctx.memberId) return forbidden();
  if (
    property.status !== PROPERTY_STATUS.published &&
    property.status !== PROPERTY_STATUS.reserved
  ) {
    return fail({ kind: "notFound" });
  }
  return ok({ saved: true });
}
