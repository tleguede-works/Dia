import "server-only";
import { fail, ok, type Result } from "@/lib/errors";
import { fieldMessages, schemaFromFields, type FieldDef } from "@/lib/forms/fields";
import type { Permission } from "@/lib/permissions";
import type { Ctx } from "@/modules/platform";
import { guard } from "./guard";

export type FormOutcome = Result<{ message?: string; redirectTo?: string }>;

export type RunFormOptions = {
  agency: string;
  permission: Permission;
  fields: readonly FieldDef[];
  input: unknown;
  /** Destination après succès (écran de lecture de l'élément enregistré). */
  redirectTo?: (ctx: Ctx, values: Record<string, unknown>) => string;
};

/**
 * Cœur des Server Actions de formulaire (E6) : revérifie la permission, revalide avec le schéma tiré
 * des mêmes définitions que le composant, puis répond. Aucune écriture en base avant E7.
 */
export async function runForm(options: RunFormOptions): Promise<FormOutcome> {
  const allowed = await guard(options.agency, options.permission);
  if (!allowed.ok) return allowed;
  const parsed = schemaFromFields(options.fields).safeParse(options.input);
  if (!parsed.success) return fail({ kind: "validation", fields: fieldMessages(parsed.error) });
  return ok({ redirectTo: options.redirectTo?.(allowed.data, parsed.data) });
}
