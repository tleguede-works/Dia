"use server";

import { fail, ok, type Result } from "@/lib/errors";
import { can } from "@/lib/permissions";
import { contextFor, fieldErrors, forbidden } from "./actions-helpers";
import { catalogData } from "./data";
import { fr } from "@/i18n/fr";
import { featureSchema, neighborhoodSchema, typeSchema } from "./schemas-catalog";

type Options = { id?: string };

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** B-38 : créer ou modifier un type de bien, nom unique dans l'agence (BO-06). */
export async function saveTypeAction(
  agencySlug: string,
  input: unknown,
  options: Options = {},
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "catalog.manage")) return forbidden();
  const parsed = typeSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const types = await catalogData.listTypes(ctx);
  const duplicate = types.find(
    (type) => type.id !== options.id && sameName(type.name, parsed.data.name),
  );
  if (duplicate) {
    return fail({
      kind: "validation",
      fields: { name: fr.bo.catalog.types.form.duplicate },
    });
  }
  if (options.id && !types.some((type) => type.id === options.id)) {
    return fail({ kind: "notFound" });
  }
  return ok({ saved: true });
}

/** B-40 : créer ou modifier une caractéristique, nom unique dans l'agence (BO-06). */
export async function saveFeatureAction(
  agencySlug: string,
  input: unknown,
  options: Options = {},
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "catalog.manage")) return forbidden();
  const parsed = featureSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const features = await catalogData.listFeatures(ctx);
  const duplicate = features.find(
    (feature) => feature.id !== options.id && sameName(feature.name, parsed.data.name),
  );
  if (duplicate) {
    return fail({
      kind: "validation",
      fields: { name: fr.bo.catalog.features.form.duplicate },
    });
  }
  if (options.id && !features.some((feature) => feature.id === options.id)) {
    return fail({ kind: "notFound" });
  }
  return ok({ saved: true });
}

/** B-42 : créer ou modifier un quartier, nom unique dans l'agence (BO-19). */
export async function saveNeighborhoodAction(
  agencySlug: string,
  input: unknown,
  options: Options = {},
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "catalog.manage")) return forbidden();
  const parsed = neighborhoodSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const neighborhoods = await catalogData.listNeighborhoods(ctx);
  const duplicate = neighborhoods.find(
    (item) => item.id !== options.id && sameName(item.name, parsed.data.name),
  );
  if (duplicate) {
    return fail({
      kind: "validation",
      fields: { name: fr.bo.catalog.neighborhoods.form.duplicate },
    });
  }
  if (options.id && !neighborhoods.some((item) => item.id === options.id)) {
    return fail({ kind: "notFound" });
  }
  return ok({ saved: true });
}

/** B-42 : un quartier utilisé par un bien ne se supprime pas, il se désactive (BO-19). */
export async function deleteNeighborhoodAction(
  agencySlug: string,
  neighborhoodId: string,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "catalog.manage")) return forbidden();

  const item = (await catalogData.listNeighborhoods(ctx)).find(
    (neighborhood) => neighborhood.id === neighborhoodId,
  );
  if (!item) return fail({ kind: "notFound" });
  if (item.propertyCount > 0) return fail({ kind: "conflict" });
  return ok({ saved: true });
}
