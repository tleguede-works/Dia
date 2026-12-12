import type { FieldOption } from "@/lib/forms/fields";
import { platformData, type Ctx } from "@/modules/platform";

/** Agents assignables : membre actif dont le rôle porte `visit.be_assigned` (G.2). */
export async function assignableAgents(ctx: Ctx): Promise<FieldOption[]> {
  const members = await platformData.listMembers(ctx);
  return members
    .filter((member) => member.isActive && member.role === "agent")
    .map((member) => ({ value: member.id, label: member.name }));
}
