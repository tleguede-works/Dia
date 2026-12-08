"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { Button, ButtonLink } from "@/components/dia/Button";
import { ReasonChooser } from "@/components/dia/ReasonChooser";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { cancelVisitAction } from "../actions";
import {
  NOTE_MAX,
  VISIT_CANCEL_REASONS,
  visitCancelSchema,
  type VisitCancelInput,
} from "../schemas";

export type CancelVisitFormProps = {
  agencySlug: string;
  visitId: string;
  backHref: string;
};

const text = fr.bo.visits.cancel;

const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));

/** B-29 : annuler une visite, motif obligatoire (F.3). */
export function CancelVisitForm({ agencySlug, visitId, backHref }: CancelVisitFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, setValue, setError, formState } = useForm<VisitCancelInput>({
    resolver: zodResolver(visitCancelSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<VisitCancelInput>,
    defaultValues: { reason: "agency", note: "" },
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await cancelVisitAction(agencySlug, visitId, values);
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof VisitCancelInput, { message });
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
    <Form onSubmit={submit} noValidate aria-label={text.title}>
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
      <p>{text.text}</p>
      <ReasonChooser
        legend={text.reason}
        name="visit-cancel-reason"
        describedBy={errors.reason?.message ? "visit-cancel-reason-error" : undefined}
        defaultValue="agency"
        onChange={(value) =>
          setValue("reason", value as VisitCancelInput["reason"], { shouldValidate: true })
        }
        options={VISIT_CANCEL_REASONS.map((value) => ({
          value,
          label: fr.labels.cancelReason[value],
        }))}
      />
      {errors.reason?.message && (
        <p id="visit-cancel-reason-error" role="alert">
          {errors.reason.message}
        </p>
      )}
      <TextField
        label={text.note}
        multiline
        rows={3}
        maxLength={NOTE_MAX}
        error={errors.note?.message}
        {...register("note")}
      />
      <Button type="submit" variant="danger" loading={pending}>
        {text.submit}
      </Button>
    </Form>
  );
}
