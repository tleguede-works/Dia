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
import { featurePropertyAction } from "../actions";
import { featurePropertySchema, type FeaturePropertyInput } from "../schemas";

export type FeaturePropertyFormProps = {
  agencySlug: string;
  propertyId: string;
  today: string;
  defaultUntil: string;
};

const text = fr.bo.properties.feature;
const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));

/** B-14 : mettre en avant jusqu'à une date (BO-04). L'enregistrement réel arrive en E7. */
export function FeaturePropertyForm({
  agencySlug,
  propertyId,
  today,
  defaultUntil,
}: FeaturePropertyFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<FeaturePropertyInput>({
    resolver: zodResolver(featurePropertySchema, undefined, {
      raw: true,
    }) as unknown as Resolver<FeaturePropertyInput>,
    defaultValues: { until: defaultUntil },
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await featurePropertyAction(agencySlug, propertyId, values);
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof FeaturePropertyInput, { message });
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
      {notice && <Banner tone="positive">{notice}</Banner>}
      {failure && <Banner tone="negative">{failure}</Banner>}
      <p>{text.text}</p>
      <TextField
        label={text.until}
        type="date"
        min={today}
        error={errors.until?.message}
        {...register("until")}
      />
      <Button type="submit" loading={pending}>
        {text.submit}
      </Button>
    </Form>
  );
}
