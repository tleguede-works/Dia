import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { platformData, type Ctx, type Session } from "@/modules/platform";

/** Session obligatoire : sans elle, B-01. */
export async function requireSession(): Promise<Session> {
  // Le back-office dépend de la session et de l'heure : rendu à la requête, jamais préparé au build.
  await connection();
  const session = await platformData.getSession();
  if (!session) redirect("/connexion");
  return session;
}

/**
 * Contexte du back-office d'une agence (`/[agence]/…`) : sans session, B-01 ; membre d'une autre
 * agence, E-02. Masquer un bouton n'est pas un contrôle : chaque action revérifie (security.md).
 */
export async function requireContext(agencySlug: string): Promise<{ session: Session; ctx: Ctx }> {
  const session = await requireSession();
  const ctx = await platformData.getContext(session, agencySlug);
  if (!ctx) redirect("/systeme/acces-refuse");
  return { session, ctx };
}
