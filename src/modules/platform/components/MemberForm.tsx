"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Button } from "@/components/dia/Button";
import { Select } from "@/components/dia/Select";
import { Sheet } from "@/components/dia/Sheet";
import { fr } from "@/i18n/fr";
import { ROLE_KEYS } from "@/lib/permissions";
import { Banner } from "@/components/dia/Banner";
import { BackOfficeForm, FormFeedback } from "@/components/back-office/form-shell";
import {
  resendInvitationAction,
  setMemberActiveAction,
  updateMemberRoleAction,
} from "../team-actions";
import { memberRoleSchema, type MemberRoleInput } from "../schemas";

export type MemberFormProps = {
  agencySlug: string;
  memberId: string;
  pendingInvitation: boolean;
  isSelf: boolean;
  role: (typeof ROLE_KEYS)[number];
  isActive: boolean;
  backHref: string;
};

const text = fr.bo.team.member;

const Actions = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
}));

/** B-45 : rôle, désactivation, réactivation et renvoi d'invitation (BO-11, ACC-04). */
export function MemberForm({
  agencySlug,
  memberId,
  pendingInvitation,
  isSelf,
  role,
  isActive,
  backHref,
}: MemberFormProps) {
  const [busy, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [activeError, setActiveError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { register, handleSubmit, setError, formState } = useForm<MemberRoleInput>({
    resolver: zodResolver(memberRoleSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<MemberRoleInput>,
    defaultValues: { role },
  });
  const errors = formState.errors;

  const run = (
    action: () => Promise<{
      ok: boolean;
      error?: { kind: string; fields?: Record<string, string> };
    }>,
    successText: string = text.done,
  ) => {
    setNotice(null);
    setFailure(null);
    setActiveError(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) return setNotice(`${successText} ${fr.bo.common.notConnected}`);
      if (result.error?.kind === "validation" && result.error.fields) {
        if (result.error.fields.role) {
          setError("role", { message: result.error.fields.role });
          return;
        }
        if (result.error.fields.active) setActiveError(result.error.fields.active);
        return;
      }
      setFailure(
        result.error?.kind === "forbidden" ? fr.bo.team.actions.forbidden : fr.bo.common.failure,
      );
    });
  };

  const saveRole = handleSubmit((values) => {
    run(() => updateMemberRoleAction(agencySlug, memberId, values));
  });

  const toggleActive = () => {
    if (isActive) return setConfirmOpen(true);
    run(() => setMemberActiveAction(agencySlug, memberId, { active: true }));
  };

  const deactivate = () => {
    setConfirmOpen(false);
    run(() => setMemberActiveAction(agencySlug, memberId, { active: false }));
  };

  const resend = () => run(() => resendInvitationAction(agencySlug, memberId), text.resent);

  return (
    <>
      <BackOfficeForm onSubmit={saveRole} noValidate aria-label={text.title}>
        <FormFeedback notice={notice} failure={failure} backHref={backHref} />
        {activeError && <Banner tone="negative">{activeError}</Banner>}
        {pendingInvitation ? (
          <>
            <p>{fr.bo.team.states.pending}</p>
            <Button type="button" loading={busy} onClick={resend}>
              {text.resend}
            </Button>
          </>
        ) : (
          <>
            <Select
              label={text.role}
              options={ROLE_KEYS.map((value) => ({ value, label: fr.bo.roles[value] }))}
              error={errors.role?.message}
              {...register("role")}
            />
            <Actions>
              <Button type="submit" loading={busy}>
                {text.submit}
              </Button>
              <Button
                type="button"
                variant={isActive ? "danger" : "secondary"}
                loading={busy}
                disabled={isActive && isSelf}
                onClick={toggleActive}
              >
                {isActive ? text.deactivate : text.reactivate}
              </Button>
            </Actions>
            {isActive && isSelf && <p>{text.self}</p>}
          </>
        )}
      </BackOfficeForm>
      <Sheet
        open={confirmOpen}
        variant="modal"
        title={text.confirmTitle}
        onClose={() => setConfirmOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              {fr.bo.common.cancel}
            </Button>
            <Button variant="danger" loading={busy} onClick={deactivate}>
              {text.confirm}
            </Button>
          </>
        }
      >
        <p>{text.deactivateText}</p>
      </Sheet>
    </>
  );
}
