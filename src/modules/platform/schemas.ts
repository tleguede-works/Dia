import { z } from "zod";
import { fr } from "@/i18n/fr";
import { isStrongPassword } from "@/lib/password-rules";
import { ROLE_KEYS } from "@/lib/permissions";

// Schémas des formulaires d'accès (B-01 à B-04, B-08), partagés par le composant et la Server Action.
const text = fr.bo.auth.errors;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, text.email);
const strongPassword = z.string().refine(isStrongPassword, text.weakPassword);
const fullName = z.string().trim().min(2, text.name).max(80, text.name);

export const loginSchema = z.object({ email, password: z.string().min(1, text.password) });
export const forgotPasswordSchema = z.object({ email });

export const newPasswordSchema = z
  .object({ token: z.string().min(1), password: strongPassword, confirm: z.string() })
  .refine((value) => value.password === value.confirm, {
    path: ["confirm"],
    message: text.mismatch,
  });

export const invitationSchema = z.object({
  token: z.string().min(1),
  name: fullName,
  password: strongPassword,
});

export const profileSchema = z.object({
  name: fullName,
  phone: z.string().trim(),
  password: z
    .string()
    .refine((value) => value === "" || isStrongPassword(value), text.weakPassword),
});

export type LoginInput = z.input<typeof loginSchema>;
export type ForgotPasswordInput = z.input<typeof forgotPasswordSchema>;
export type NewPasswordInput = z.input<typeof newPasswordSchema>;
export type InvitationInput = z.input<typeof invitationSchema>;
export type ProfileInput = z.input<typeof profileSchema>;

// Schémas de l'équipe (B-44, B-45).
const teamText = fr.bo.team;

export const teamInviteSchema = z.object({
  email,
  role: z.enum(ROLE_KEYS, { error: teamText.invite.errors.role }),
});

export const memberRoleSchema = z.object({
  role: z.enum(ROLE_KEYS, { error: teamText.member.errors.role }),
});

export const memberActiveSchema = z.object({
  active: z.boolean({ error: teamText.member.errors.active }),
});

export type TeamInviteInput = z.input<typeof teamInviteSchema>;
export type MemberRoleInput = z.input<typeof memberRoleSchema>;
export type MemberActiveInput = z.input<typeof memberActiveSchema>;
