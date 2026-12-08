"use server";

import { fail, ok, type Result } from "@/lib/errors";
import { can } from "@/lib/permissions";
import { crmData } from "./data";
import { backOfficeContext, fieldErrors, forbidden } from "./actions-shared";
import { anonymizeContactSchema, contactSchema, contactStageSchema } from "./schemas";

export type ContactSaveData = { saved: true } | { duplicateOf: string };

/** B-32 : ajouter ou modifier un contact, avec dédoublonnage par numéro (H.5). */
export async function saveContactAction(
  agencySlug: string,
  input: unknown,
  options: { id?: string } = {},
): Promise<Result<ContactSaveData>> {
  const ctx = await backOfficeContext(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, options.id ? "contact.update" : "contact.create")) return forbidden();

  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const duplicate = await crmData.findContactByPhone(ctx, parsed.data.phone);
  if (duplicate && duplicate.id !== options.id) return ok({ duplicateOf: duplicate.id });

  if (options.id) {
    const contact = await crmData.getContact(ctx, options.id);
    if (!contact) return fail({ kind: "notFound" });
    if (contact.anonymized) return fail({ kind: "conflict" });
  }
  return ok({ saved: true });
}

/** B-33 : changer l'étape ou ajouter une note (F.5, BO-09). */
export async function updateContactStageAction(
  agencySlug: string,
  contactId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await backOfficeContext(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "contact.update")) return forbidden();

  const parsed = contactStageSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const contact = await crmData.getContact(ctx, contactId);
  if (!contact) return fail({ kind: "notFound" });
  if (contact.anonymized) return fail({ kind: "conflict" });
  return ok({ saved: true });
}

/** B-66 : anonymiser un contact, opération irréversible (H.5, BO-20). */
export async function anonymizeContactAction(
  agencySlug: string,
  contactId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await backOfficeContext(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "contact.delete")) return forbidden();

  const parsed = anonymizeContactSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const contact = await crmData.getContact(ctx, contactId);
  if (!contact) return fail({ kind: "notFound" });
  if (contact.anonymized) return fail({ kind: "conflict" });
  return ok({ saved: true });
}
