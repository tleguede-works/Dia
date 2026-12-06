import "server-only";
import { fail, ok, type Result } from "@/lib/errors";
import { can, type Permission } from "@/lib/permissions";
import { platformData, type Ctx } from "@/modules/platform";

/**
 * Contrôle d'une action sensible : session, appartenance à l'agence, permission. Masquer un bouton
 * n'est pas une protection : chaque Server Action rappelle cette fonction (security.md §Tenant
 * Isolation) ; un appel direct interdit renvoie `forbidden`, c'est-à-dire E-02.
 */
export async function guard(agencySlug: string, permission: Permission): Promise<Result<Ctx>> {
  const session = await platformData.getSession();
  if (!session) return fail({ kind: "unauthorized" });
  const ctx = await platformData.getContext(session, agencySlug);
  if (!ctx || !can(ctx.role, permission)) return fail({ kind: "forbidden" });
  return ok(ctx);
}
