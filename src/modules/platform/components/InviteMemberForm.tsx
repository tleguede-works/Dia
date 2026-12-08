"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Button } from "@/components/dia/Button";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { DEFAULT_MEMBER_ROLE, ROLE_KEYS } from "@/lib/permissions";
import { BackOfficeForm, FormFeedback, failureMessage } from "@/components/back-office/form-shell";
import { inviteMemberAction } from "../team-actions";
import { teamInviteSchema, type TeamInviteInput } from "../schemas";

export type InviteMemberFormProps = { agencySlug: string; backHref: string };

const text = fr.bo.team.invite;

/** B-44 : inviter un membre par e-mail avec un rôle (ACC-03). */
export function InviteMemberForm({ agencySlug, backHref }: InviteMemberFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<TeamInviteInput>({
    resolver: zodResolver(teamInviteSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<TeamInviteInput>,
    defaultValues: { email: "", role: DEFAULT_MEMBER_ROLE },
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await inviteMemberAction(agencySlug, values);
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof TeamInviteInput, { message });
        }
        return;
      }
      setFailure(failureMessage(result.error, fr.bo.team.actions.forbidden));
    });
  });

  return (
    <BackOfficeForm onSubmit={submit} noValidate aria-label={text.title}>
      <FormFeedback notice={notice} failure={failure} backHref={backHref} />
      <p>{text.subtitle}</p>
      <TextField
        label={text.email}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <Select
        label={text.role}
        options={ROLE_KEYS.map((role) => ({ value: role, label: fr.bo.roles[role] }))}
        error={errors.role?.message}
        {...register("role")}
      />
      <Button type="submit" loading={pending}>
        {text.submit}
      </Button>
    </BackOfficeForm>
  );
}
