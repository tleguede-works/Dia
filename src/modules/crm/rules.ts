import { can, scopeOf } from "@/lib/permissions";
import type { Ctx } from "@/modules/platform";
import type { InquiryItem, InquiryStatus, VisitItem, VisitStatus } from "./types";

// Règles de F.2 et F.3 et portées de G.3, partagées par les écrans (interface) et les actions
// serveur (contrôle). Masquer un bouton n'est pas une protection (security.md).

const OPEN_INQUIRY: readonly InquiryStatus[] = ["new", "qualified"];
const TERMINAL_VISIT: readonly VisitStatus[] = ["done", "no_show", "cancelled", "expired"];

export const isOpenInquiry = (inquiry: Pick<InquiryItem, "status">): boolean =>
  OPEN_INQUIRY.includes(inquiry.status);

export const isTerminalVisit = (visit: Pick<VisitItem, "status">): boolean =>
  TERMINAL_VISIT.includes(visit.status);

/** `inquiry.read` en « siennes » : la demande porte sur un bien dont je suis l'agent (G.3). */
export function canReadInquiry(ctx: Ctx, inquiry: Pick<InquiryItem, "propertyAgentId">): boolean {
  const scope = scopeOf(ctx.role, "inquiry.read");
  return scope !== null && (scope === "all" || inquiry.propertyAgentId === ctx.memberId);
}

/** `inquiry.process` : seulement une demande encore ouverte. */
export function canProcessInquiry(
  ctx: Ctx,
  inquiry: Pick<InquiryItem, "propertyAgentId" | "status">,
): boolean {
  const scope = scopeOf(ctx.role, "inquiry.process");
  return (
    scope !== null &&
    isOpenInquiry(inquiry) &&
    (scope === "all" || inquiry.propertyAgentId === ctx.memberId)
  );
}

/** `visit.read` en « siennes » : la visite m'est affectée (G.3). */
export function canReadVisit(ctx: Ctx, visit: Pick<VisitItem, "agentId">): boolean {
  const scope = scopeOf(ctx.role, "visit.read");
  return scope !== null && (scope === "all" || visit.agentId === ctx.memberId);
}

/** B-26 en modification : `visit.assign`, sur une visite qui n'est pas terminale. */
export function canAssignVisit(ctx: Ctx, visit: Pick<VisitItem, "status">): boolean {
  return can(ctx.role, "visit.assign") && !isTerminalVisit(visit);
}

export function canCancelVisit(ctx: Ctx, visit: Pick<VisitItem, "status">): boolean {
  return can(ctx.role, "visit.cancel") && !isTerminalVisit(visit);
}

/** B-67 : visite affectée, pas encore commencée exclue (F.3) ; l'agent ne renseigne que les siennes. */
export function canUpdateVisitStatus(
  ctx: Ctx,
  visit: Pick<VisitItem, "status" | "agentId">,
): boolean {
  const scope = scopeOf(ctx.role, "visit.update_status");
  return (
    scope !== null &&
    visit.status === "assigned" &&
    (scope === "all" || visit.agentId === ctx.memberId)
  );
}
