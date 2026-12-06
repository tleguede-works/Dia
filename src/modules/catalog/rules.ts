import { scopeOf } from "@/lib/permissions";
import type { Ctx } from "@/modules/platform";
import type { PropertyListItem } from "./types";

/**
 * `property.confirm` (G.3) : tous les biens pour le gestionnaire et le secrétariat, les siens pour
 * l'agent. Seul un bien publié ou réservé se confirme (BO-05).
 */
export function canConfirm(
  ctx: Ctx,
  property: Pick<PropertyListItem, "status" | "agentId">,
): boolean {
  const scope = scopeOf(ctx.role, "property.confirm");
  if (!scope || (property.status !== "published" && property.status !== "reserved")) return false;
  return scope === "all" || property.agentId === ctx.memberId;
}
