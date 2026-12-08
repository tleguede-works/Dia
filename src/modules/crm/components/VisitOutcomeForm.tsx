"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { Button, ButtonLink } from "@/components/dia/Button";
import { ReasonChooser } from "@/components/dia/ReasonChooser";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { setVisitOutcomeAction } from "../actions";
import { VISIT_OUTCOMES, visitOutcomeSchema, type VisitOutcomeInput } from "../schemas";

export type VisitOutcomeFormProps = {
  agencySlug: string;
  visitId: string;
  backHref: string;
};

const text = fr.bo.visits.outcome;

const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));

/** B-67 : visite effectuée ou client absent, après l'heure de la visite (F.3). */
export function VisitOutcomeForm({ agencySlug, visitId, backHref }: VisitOutcomeFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { handleSubmit, setValue, setError, formState } = useForm<VisitOutcomeInput>({
    resolver: zodResolver(visitOutcomeSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<VisitOutcomeInput>,
    defaultValues: { outcome: "done" },
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await setVisitOutcomeAction(agencySlug, visitId, values);
      if (result.ok) return setNotice(`${text.saved} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof VisitOutcomeInput, { message });
        }
        return;
      }
      setFailure(
        result.error.kind === "conflict"
          ? text.tooEarly
          : result.error.kind === "forbidden"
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
        legend={text.label}
        name="visit-outcome"
        describedBy={errors.outcome?.message ? "visit-outcome-error" : undefined}
        defaultValue="done"
        onChange={(value) =>
          setValue("outcome", value as VisitOutcomeInput["outcome"], { shouldValidate: true })
        }
        options={VISIT_OUTCOMES.map((value) => ({
          value,
          label: text[value === "done" ? "done" : "noShow"],
        }))}
      />
      {errors.outcome?.message && (
        <p id="visit-outcome-error" role="alert">
          {errors.outcome.message}
        </p>
      )}
      <Button type="submit" loading={pending}>
        {text.submit}
      </Button>
    </Form>
  );
}
