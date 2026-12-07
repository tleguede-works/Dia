"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { Button } from "@/components/dia/Button";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { confirmPropertyAction } from "../actions";
import { confirmPropertySchema, type ConfirmPropertyInput } from "../schemas";

export type ConfirmPropertyFormProps = {
  agencySlug: string;
  propertyId: string;
  staleDays: number | null;
};

const text = fr.bo.properties.confirm;
const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));

/** B-16 : confirmer la disponibilité, qui repart pour 30 jours (BO-05). */
export function ConfirmPropertyForm({
  agencySlug,
  propertyId,
  staleDays,
}: ConfirmPropertyFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<ConfirmPropertyInput>({
    resolver: zodResolver(confirmPropertySchema, undefined, {
      raw: true,
    }) as unknown as Resolver<ConfirmPropertyInput>,
    defaultValues: { note: "" },
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await confirmPropertyAction(agencySlug, propertyId, values);
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      setFailure(
        result.error.kind === "forbidden"
          ? fr.bo.properties.actions.forbidden
          : fr.bo.common.failure,
      );
    });
  });

  return (
    <Form onSubmit={submit} noValidate aria-label={text.title}>
      {notice && <Banner tone="positive">{notice}</Banner>}
      {failure && <Banner tone="negative">{failure}</Banner>}
      <p>{text.text}</p>
      {staleDays !== null && <p>{text.stale(staleDays)}</p>}
      <TextField
        label={fr.bo.properties.form.accessNotes}
        multiline
        rows={3}
        maxLength={500}
        error={errors.note?.message}
        {...register("note")}
      />
      <Button type="submit" loading={pending}>
        {text.submit}
      </Button>
    </Form>
  );
}
