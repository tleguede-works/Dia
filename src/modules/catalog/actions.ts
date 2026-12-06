"use server";

import { fail, ok } from "@/lib/errors";
import { allFields } from "@/lib/forms/fields";
import { todayIn } from "@/lib/format/dates";
import { scopeOf } from "@/lib/permissions";
import { fr } from "@/i18n/fr";
import { guard } from "@/server/guard";
import { runForm, type FormOutcome } from "@/server/run-form";
import { catalogData } from "./data";
import { confirmSteps, featureSteps, propertySteps } from "./forms";
import { canConfirm } from "./rules";

const MIN_PHOTOS = 3; // H.4

async function lists(agency: string, permission: "property.create" | "property.update") {
  const allowed = await guard(agency, permission);
  if (!allowed.ok) return allowed;
  const ctx = allowed.data;
  const [types, neighborhoods, features] = await Promise.all([
    catalogData.listTypes(ctx),
    catalogData.listNeighborhoods(ctx),
    catalogData.listFeatures(ctx),
  ]);
  return ok({
    ctx,
    lists: {
      types,
      neighborhoods,
      features,
      canSeeAddress: scopeOf(ctx.role, "property.exact_address") !== null,
    },
  });
}

/** B-12 (créer) et B-13 (modifier) : revérifie le droit, revalide avec le schéma de l'assistant. */
export async function saveProperty(
  agency: string,
  propertyId: string | null,
  input: unknown,
): Promise<FormOutcome> {
  const permission = propertyId ? "property.update" : "property.create";
  const loaded = await lists(agency, permission);
  if (!loaded.ok) return loaded;
  return runForm({
    agency,
    permission,
    input,
    fields: allFields(propertySteps(loaded.data.lists)),
    redirectTo: (ctx) => `/${ctx.agency.slug}/biens${propertyId ? `/${propertyId}` : ""}`,
  });
}

/** B-14 : le plafond `max_featured` s'applique (H.6). */
export async function featureProperty(
  agency: string,
  propertyId: string,
  input: unknown,
): Promise<FormOutcome> {
  const allowed = await guard(agency, "property.feature");
  if (!allowed.ok) return allowed;
  const counts = await catalogData.getCounts(allowed.data);
  const property = await catalogData.getProperty(allowed.data, propertyId);
  if (!property) return fail({ kind: "notFound" });
  if (!property.isFeatured && counts.featured >= counts.maxFeatured) {
    return fail({
      kind: "validation",
      fields: { until: fr.bo.properties.feature.limit(counts.maxFeatured) },
    });
  }
  const today = todayIn();
  const parsed = await runForm({
    agency,
    permission: "property.feature",
    input,
    fields: allFields(featureSteps(counts.maxFeatured)),
    redirectTo: (ctx) => `/${ctx.agency.slug}/biens/${propertyId}`,
  });
  if (
    parsed.ok &&
    typeof (input as { until?: string }).until === "string" &&
    (input as { until: string }).until < today
  ) {
    return fail({ kind: "validation", fields: { until: fr.defForm.errors.required } });
  }
  return parsed;
}

/** B-16 : la réponse met à jour la date de confirmation ou le statut du bien (H.3, H.9). */
export async function confirmProperty(
  agency: string,
  propertyId: string,
  input: unknown,
): Promise<FormOutcome> {
  return runForm({
    agency,
    permission: "property.confirm",
    input,
    fields: allFields(confirmSteps()),
    redirectTo: (ctx) => `/${ctx.agency.slug}/biens/a-confirmer`,
  });
}

/** B-11 : publier demande `property.publish` et les règles de F.1, vérifiées ici et non seulement affichées. */
export async function publishProperty(agency: string, propertyId: string): Promise<FormOutcome> {
  const allowed = await guard(agency, "property.publish");
  if (!allowed.ok) return allowed;
  const property = await catalogData.getProperty(allowed.data, propertyId);
  if (!property) return fail({ kind: "notFound" });
  const missing = [
    property.price ? null : fr.bo.properties.missing.price,
    property.photoCount >= MIN_PHOTOS ? null : fr.bo.properties.missing.photos,
    property.typeName ? null : fr.bo.properties.missing.type,
    property.transaction ? null : fr.bo.properties.missing.transaction,
    property.neighborhoodName ? null : fr.bo.properties.missing.neighborhood,
  ].filter(Boolean);
  if (missing.length > 0)
    return fail({
      kind: "validation",
      fields: { publish: fr.bo.properties.publishRefused(missing.join(", ")) },
    });
  return ok({ message: fr.defForm.demoSaved });
}

/** B-11 : archiver demande `property.archive`. */
export async function archiveProperty(agency: string, propertyId: string): Promise<FormOutcome> {
  const allowed = await guard(agency, "property.archive");
  if (!allowed.ok) return allowed;
  const property = await catalogData.getProperty(allowed.data, propertyId);
  return property ? ok({ message: fr.defForm.demoSaved }) : fail({ kind: "notFound" });
}
