"use server";

import { fail, ok, type Result } from "@/lib/errors";
import { can } from "@/lib/permissions";
import { resolveBrand } from "@/theme/brand";
import { contextFor, fieldErrors, forbidden } from "./actions-shared";
import { identitySchema, legalTextsSchema, visitSettingsSchema } from "./settings-schemas";
import { fr } from "@/i18n/fr";

const text = fr.bo.settings;

/** B-53 : identité et marque ; une couleur sous 4,5:1 est refusée (ADR-06). */
export async function saveIdentityAction(
  agencySlug: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "settings.manage")) return forbidden();
  const parsed = identitySchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const brand = resolveBrand(parsed.data.primaryColor);
  if (!brand.ok) {
    return fail({
      kind: "validation",
      fields: {
        primaryColor:
          brand.reason === "invalid_color"
            ? text.identity.errors.colorInvalid
            : text.identity.errors.colorContrast,
      },
    });
  }
  return ok({ saved: true });
}

/** B-55 : mode de visite, frais, délai de réponse et minimum de photos (BO-12). */
export async function saveVisitSettingsAction(
  agencySlug: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "settings.manage")) return forbidden();
  const parsed = visitSettingsSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  return ok({ saved: true });
}

/** B-56 : textes légaux ; un champ vide utilise le texte par défaut de la plateforme (PUB-15). */
export async function saveLegalTextsAction(
  agencySlug: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await contextFor(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "settings.manage")) return forbidden();
  const parsed = legalTextsSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  return ok({ saved: true });
}
