"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { AuthCard } from "@/components/dia/AuthCard";
import { Banner } from "@/components/dia/Banner";
import { Button } from "@/components/dia/Button";
import { PasswordField } from "@/components/dia/PasswordField";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import type { AppError, Result } from "@/lib/errors";
import { v } from "@/theme/vars";
import {
  acceptInvitationAction,
  forgotPasswordAction,
  loginAction,
  newPasswordAction,
} from "../actions";
import { forgotPasswordSchema, invitationSchema, loginSchema, newPasswordSchema } from "../schemas";

export type AuthFormProps = {
  kind: "login" | "forgot" | "reset" | "invite";
  /** Jeton du lien d'invitation ou de réinitialisation (E-05 s'il est expiré). */
  token?: string;
  agencyName?: string;
  /** Message d'information (« Votre mot de passe est enregistré »). */
  notice?: string;
};

type Values = { email: string; password: string; confirm: string; name: string; token: string };

const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  color: v("ink"),
}));

const text = fr.bo.auth;
const SCHEMAS = {
  login: loginSchema,
  forgot: forgotPasswordSchema,
  reset: newPasswordSchema,
  invite: invitationSchema,
} as const;

function messageFor(error: AppError): string {
  return error.kind === "unauthorized" ? text.loginFailed : text.errors.unknown;
}

/** B-01 à B-04 : formulaires d'accès. Les messages ne disent jamais si une adresse existe (ACC-01, ACC-02). */
export function AuthForm({ kind, token = "", agencyName = "", notice }: AuthFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(SCHEMAS[kind], undefined, { raw: true }) as unknown as Resolver<Values>,
    defaultValues: { email: "", password: "", confirm: "", name: "", token },
  });
  const { register, control, handleSubmit, setError, formState } = form;
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setFailure(null);
    startTransition(async () => {
      const result: Result<{ redirectTo?: string; sent?: true }> =
        kind === "login"
          ? await loginAction(values)
          : kind === "forgot"
            ? await forgotPasswordAction(values)
            : kind === "reset"
              ? await newPasswordAction(values)
              : await acceptInvitationAction(values);
      if (result.ok) {
        if (result.data.redirectTo) router.push(result.data.redirectTo);
        else setSent(true);
        return;
      }
      const { error } = result;
      if (error.kind === "validation" && error.fields) {
        for (const [field, message] of Object.entries(error.fields))
          setError(field as keyof Values, { message });
        return;
      }
      setFailure(messageFor(error));
    });
  });

  const title = {
    login: text.loginTitle,
    forgot: text.forgotTitle,
    reset: text.resetTitle,
    invite: text.inviteTitle(agencyName),
  }[kind];
  const subtitle = {
    login: text.loginSubtitle,
    forgot: text.forgotSubtitle,
    reset: text.resetSubtitle,
    invite: text.inviteSubtitle,
  }[kind];
  const submitLabel = {
    login: text.login,
    forgot: text.forgotSend,
    reset: text.resetSave,
    invite: text.inviteAccept,
  }[kind];
  const footer =
    kind === "login" ? (
      <Link href="/connexion/mot-de-passe-oublie">{text.forgot}</Link>
    ) : kind === "forgot" ? (
      <Link href="/connexion">{text.backToLogin}</Link>
    ) : undefined;

  return (
    <AuthCard title={title} subtitle={subtitle} aside={fr.auth.aside} footer={footer}>
      <Form onSubmit={submit} noValidate aria-label={title}>
        {notice && <Banner tone="positive">{notice}</Banner>}
        {sent && <Banner tone="positive">{text.forgotSent}</Banner>}
        {(kind === "login" || kind === "forgot") && (
          <TextField
            label={text.email}
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
        )}
        {kind === "invite" && (
          <TextField
            label={text.fullName}
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
        )}
        {kind === "login" && (
          <TextField
            label={text.password}
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
        )}
        {(kind === "reset" || kind === "invite") && (
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <PasswordField
                label={text.newPassword}
                showRules
                autoComplete="new-password"
                error={errors.password?.message}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        )}
        {kind === "reset" && (
          <Controller
            control={control}
            name="confirm"
            render={({ field }) => (
              <PasswordField
                label={text.confirmPassword}
                autoComplete="new-password"
                error={errors.confirm?.message}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        )}
        {failure && <Banner tone="negative">{failure}</Banner>}
        <Button type="submit" loading={pending}>
          {submitLabel}
        </Button>
        {kind === "login" && <small>{text.demoHint}</small>}
      </Form>
    </AuthCard>
  );
}
