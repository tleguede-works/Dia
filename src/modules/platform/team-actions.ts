"use server";

import { z } from "zod";
import { fr } from "@/i18n/fr";
import { fail, ok, type AppError, type Result } from "@/lib/errors";
import { can } from "@/lib/permissions";
import { platformData } from "./data";
import { memberActiveSchema, memberRoleSchema, teamInviteSchema } from "./schemas";
import type { Ctx } from "./types";

const text = fr.bo.team;

function fieldErrors(error: z.ZodError): AppError {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { kind: "validation", fields };
}

async function teamContext(agencySlug: string): Promise<Ctx | null> {
  const session = await platformData.getSession();
  if (!session) return null;
  return platformData.getContext(session, agencySlug);
}

const forbidden = () => fail({ kind: "forbidden" as const });

/** B-44 : inviter un membre par e-mail avec un rôle (BO-11, ACC-03). */
export async function inviteMemberAction(
  agencySlug: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await teamContext(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "team.manage")) return forbidden();
  const parsed = teamInviteSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const email = parsed.data.email.toLowerCase();
  const members = await platformData.listMembers(ctx);
  if (members.some((member) => member.email.toLowerCase() === email)) {
    return fail({ kind: "validation", fields: { email: text.invite.duplicate } });
  }
  return ok({ saved: true });
}

/** B-45 : changer le rôle d'un membre actif (BO-11). */
export async function updateMemberRoleAction(
  agencySlug: string,
  memberId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await teamContext(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "team.manage")) return forbidden();
  const parsed = memberRoleSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const member = await platformData.getMember(ctx, memberId);
  if (!member) return fail({ kind: "notFound" });
  if (member.pendingInvitation) return fail({ kind: "conflict" });

  if (member.isActive && member.role === "manager" && parsed.data.role !== "manager") {
    const managers = (await platformData.listMembers(ctx)).filter(
      (item) => item.isActive && !item.pendingInvitation && item.role === "manager",
    );
    if (managers.length <= 1) {
      return fail({ kind: "validation", fields: { role: text.member.lastManagerRole } });
    }
  }
  return ok({ saved: true });
}

/** B-45 : désactiver ou réactiver un membre (BO-11, ACC-04). */
export async function setMemberActiveAction(
  agencySlug: string,
  memberId: string,
  input: unknown,
): Promise<Result<{ saved: true }>> {
  const ctx = await teamContext(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "team.manage")) return forbidden();
  const parsed = memberActiveSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));

  const member = await platformData.getMember(ctx, memberId);
  if (!member) return fail({ kind: "notFound" });
  if (member.pendingInvitation) return fail({ kind: "conflict" });

  if (!parsed.data.active && member.isActive) {
    if (member.id === ctx.memberId) {
      return fail({ kind: "validation", fields: { active: text.member.self } });
    }
    if (member.role === "manager") {
      const managers = (await platformData.listMembers(ctx)).filter(
        (item) => item.isActive && !item.pendingInvitation && item.role === "manager",
      );
      if (managers.length <= 1) {
        return fail({ kind: "validation", fields: { active: text.member.lastManager } });
      }
    }
  }
  return ok({ saved: true });
}

/** B-45 : renvoyer l'invitation d'un membre en attente (BO-11). */
export async function resendInvitationAction(
  agencySlug: string,
  invitationId: string,
): Promise<Result<{ saved: true }>> {
  const ctx = await teamContext(agencySlug);
  if (!ctx) return forbidden();
  if (!can(ctx.role, "team.manage")) return forbidden();

  const invitation = await platformData.getMember(ctx, invitationId);
  if (!invitation) return fail({ kind: "notFound" });
  if (!invitation.pendingInvitation) return fail({ kind: "conflict" });
  return ok({ saved: true });
}
