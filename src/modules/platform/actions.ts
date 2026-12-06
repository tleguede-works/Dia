"use server";

import { z } from "zod";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo/credentials";
import { fail, ok, type AppError, type Result } from "@/lib/errors";
import { ROLE_KEYS } from "@/lib/permissions";
import { readDemoRole, writeDemoRole } from "@/server/demo-session";
import { platformData } from "./data";
import {
  forgotPasswordSchema,
  invitationSchema,
  loginSchema,
  newPasswordSchema,
  profileSchema,
} from "./schemas";

type Redirect = Result<{ redirectTo: string }>;

const EXPIRED_TOKENS = new Set(["expire", "invalide"]);
const EXPIRED_LINK = "/systeme/lien-invalide";

function fieldErrors(error: z.ZodError): AppError {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { kind: "validation", fields };
}

/** Où aller après la connexion : une agence directement, ou le choix d'agence (B-68, BO-23). */
async function landingAfterLogin(): Promise<string> {
  const session = await platformData.getSession();
  const memberships = session?.memberships ?? [];
  if (memberships.length === 1) return `/${memberships[0]!.agency.slug}`;
  return memberships.length === 0 ? "/connexion" : "/choisir-agence";
}

/** B-01 : un seul message d'échec, que l'adresse existe ou non (ACC-01). Démonstration : cookie de rôle. */
export async function loginAction(input: unknown): Promise<Redirect> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  const role = DEMO_ACCOUNTS[parsed.data.email];
  if (!role || parsed.data.password !== DEMO_PASSWORD) return fail({ kind: "unauthorized" });
  await writeDemoRole(role);
  return ok({ redirectTo: await landingAfterLogin() });
}

/** B-02 : la même réponse que l'adresse existe ou non (ACC-02) ; aucun e-mail n'est envoyé en démonstration. */
export async function forgotPasswordAction(input: unknown): Promise<Result<{ sent: true }>> {
  const parsed = forgotPasswordSchema.safeParse(input);
  return parsed.success ? ok({ sent: true }) : fail(fieldErrors(parsed.error));
}

/** B-03 : un lien expiré ou invalide mène à E-05 (ACC-02). */
export async function newPasswordAction(input: unknown): Promise<Redirect> {
  const parsed = newPasswordSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  if (EXPIRED_TOKENS.has(parsed.data.token)) return ok({ redirectTo: EXPIRED_LINK });
  return ok({ redirectTo: "/connexion?reinitialise=1" });
}

/** B-04 : un lien d'invitation de plus de 7 jours mène à E-05 (ACC-03). */
export async function acceptInvitationAction(input: unknown): Promise<Redirect> {
  const parsed = invitationSchema.safeParse(input);
  if (!parsed.success) return fail(fieldErrors(parsed.error));
  if (EXPIRED_TOKENS.has(parsed.data.token)) return ok({ redirectTo: EXPIRED_LINK });
  await writeDemoRole("agent");
  return ok({ redirectTo: await landingAfterLogin() });
}

/** B-08 : validé comme sur le serveur ; l'enregistrement réel est branché en E7. */
export async function updateProfileAction(input: unknown): Promise<Result<{ saved: true }>> {
  const parsed = profileSchema.safeParse(input);
  return parsed.success ? ok({ saved: true }) : fail(fieldErrors(parsed.error));
}

export async function logoutAction(): Promise<void> {
  await writeDemoRole(null);
}

/** T-47 : sélecteur de rôle de démonstration (développement seulement). */
export async function setDemoRoleAction(role: string): Promise<void> {
  if (process.env.NODE_ENV === "production") return;
  const next = ROLE_KEYS.find((key) => key === role);
  if (next && (await readDemoRole())) await writeDemoRole(next);
}
