"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Button, ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import {
  BackOfficeForm,
  BackOfficeRow,
  FormFeedback,
  failureMessage,
} from "@/components/back-office/form-shell";
import { scheduleVisitAction } from "../actions";
import { NOTE_MAX, visitScheduleSchema, type VisitScheduleInput } from "../schemas";

export type VisitFormDefaults = {
  date: string;
  time: string;
  agentId: string;
  note: string;
};

export type VisitFormProps = {
  agencySlug: string;
  mode: "create" | "edit";
  visitId?: string;
  inquiryId?: string;
  defaults: VisitFormDefaults;
  agents: readonly { value: string; label: string }[];
  today: string;
  backHref: string;
  teamHref: string;
};

const text = fr.bo.visits.schedule;

/** B-26 : programmer, convertir ou modifier une visite (F.3). */
export function VisitForm({
  agencySlug,
  mode,
  visitId,
  inquiryId,
  defaults,
  agents,
  today,
  backHref,
  teamHref,
}: VisitFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<VisitScheduleInput>({
    resolver: zodResolver(visitScheduleSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<VisitScheduleInput>,
    defaultValues: defaults,
  });
  const errors = formState.errors;

  if (agents.length === 0) {
    return (
      <EmptyState
        title={text.noAgent}
        text={text.noAgentText}
        action={
          <ButtonLink href={teamHref} variant="secondary" icon="user">
            {text.noAgentLink}
          </ButtonLink>
        }
      />
    );
  }

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await scheduleVisitAction(agencySlug, values, { visitId, inquiryId });
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof VisitScheduleInput, { message });
        }
        return;
      }
      setFailure(failureMessage(result.error, fr.bo.common.forbidden));
    });
  });

  return (
    <BackOfficeForm onSubmit={submit} noValidate aria-label={text.titleCreate}>
      <FormFeedback notice={notice} failure={failure} backHref={backHref} />
      <BackOfficeRow>
        <TextField
          label={text.date}
          type="date"
          min={today}
          error={errors.date?.message}
          {...register("date")}
        />
        <TextField
          label={text.time}
          type="time"
          error={errors.time?.message}
          {...register("time")}
        />
      </BackOfficeRow>
      <Select
        label={text.agent}
        options={[{ value: "", label: fr.bo.common.emptyValue }, ...agents]}
        error={errors.agentId?.message}
        {...register("agentId")}
      />
      <TextField
        label={text.note}
        multiline
        rows={3}
        maxLength={NOTE_MAX}
        error={errors.note?.message}
        {...register("note")}
      />
      <Button type="submit" loading={pending}>
        {mode === "create" ? text.submitCreate : text.submitEdit}
      </Button>
    </BackOfficeForm>
  );
}
