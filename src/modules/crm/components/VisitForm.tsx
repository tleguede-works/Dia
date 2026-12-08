"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { Button, ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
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

const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));
const Row = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  gridTemplateColumns: "1fr",
  "@media (min-width: 720px)": { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
}));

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
      setFailure(
        result.error.kind === "forbidden"
          ? fr.bo.properties.actions.forbidden
          : fr.bo.common.failure,
      );
    });
  });

  return (
    <Form onSubmit={submit} noValidate aria-label={text.titleCreate}>
      {notice && (
        <Banner
          tone="positive"
          action={
            <ButtonLink href={backHref} variant="secondary">
              {fr.bo.common.back}
            </ButtonLink>
          }
        >
          {notice}
        </Banner>
      )}
      {failure && <Banner tone="negative">{failure}</Banner>}
      <Row>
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
      </Row>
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
    </Form>
  );
}
