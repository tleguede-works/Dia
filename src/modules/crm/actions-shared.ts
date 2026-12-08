import { z } from "zod";
import { fail, type AppError } from "@/lib/errors";
import { platformData, type Ctx } from "@/modules/platform";

/** Erreurs de champ d'un schéma zod, pour une Server Action (forms.md §Server Errors). */
export function fieldErrors(error: z.ZodError): AppError {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { kind: "validation", fields };
}

/** Contexte du back-office pour une action ; `null` sans session ni accès à l'agence. */
export async function backOfficeContext(agencySlug: string): Promise<Ctx | null> {
  const session = await platformData.getSession();
  if (!session) return null;
  return platformData.getContext(session, agencySlug);
}

export const forbidden = () => fail({ kind: "forbidden" as const });
