"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile } from "@marsidev/react-turnstile";
import { useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { Button } from "@/components/dia/Button";
import { Checkbox } from "@/components/dia/Checkbox";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import type { AppError } from "@/lib/errors";
import { v } from "@/theme/vars";
import { submitInquiryAction } from "../actions";
import { DAY_PERIODS, informationSchema, visitRequestSchema, MESSAGE_MAX } from "../schemas";

export type InquiryFormProps = {
  kind: "information" | "visit_request";
  reference: string;
  /** Mention légale du consentement : lien vers P-08. */
  privacyHref: string;
  /** Aujourd'hui et J+30 dans le fuseau de l'agence (AAAA-MM-JJ). */
  today: string;
  lastDay: string;
  turnstileSiteKey: string;
};

type FormValues = {
  reference: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  consent: boolean;
  turnstileToken: string;
  preferredDate: string;
  preferredPeriod: (typeof DAY_PERIODS)[number];
};

const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));

const text = fr.site.inquiry;
const FIELD_NAMES = [
  "name",
  "phone",
  "email",
  "message",
  "preferredDate",
  "preferredPeriod",
  "consent",
  "turnstileToken",
] as const;

/** Message global d'une erreur qui n'est pas rattachée à un champ. */
function globalMessage(error: AppError): string | null {
  if (error.kind === "validation") return null;
  return text.errors[error.kind];
}

/** P-05 et P-10 : formulaire public sans compte (nom + WhatsApp), validé comme sur le serveur (PUB-06, PUB-07). */
export function InquiryForm({
  kind,
  reference,
  privacyHref,
  today,
  lastDay,
  turnstileSiteKey,
}: InquiryFormProps) {
  const isVisit = kind === "visit_request";
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failure, setFailure] = useState<string | null>(null);
  // `raw` : le navigateur ne fait que valider ; la saisie brute part à la Server Action, qui normalise.
  const resolver = zodResolver(
    isVisit ? visitRequestSchema(today, lastDay) : informationSchema,
    undefined,
    { raw: true },
  ) as unknown as Resolver<FormValues>;
  const form = useForm<FormValues>({
    resolver,
    defaultValues: {
      reference,
      name: "",
      phone: "",
      email: "",
      message: "",
      consent: false,
      turnstileToken: "",
      preferredDate: today,
      preferredPeriod: "any",
    },
  });
  const { register, handleSubmit, setError, setValue, formState } = form;
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setFailure(null);
    startTransition(async () => {
      // Réussite : navigation vers P-06 ou P-11. Sinon la saisie est gardée et l'erreur affichée.
      const result = await submitInquiryAction(kind, values);
      if (result.ok) {
        router.push(result.data.redirectTo);
        return;
      }
      const error = result.error;
      if (error.kind === "validation" && error.fields) {
        for (const field of FIELD_NAMES) {
          const message = error.fields[field];
          if (message) setError(field, { message });
        }
        return;
      }
      setFailure(globalMessage(error) ?? text.errors.unknown);
    });
  });

  return (
    <Form onSubmit={submit} noValidate aria-label={isVisit ? text.visitTitle : text.questionTitle}>
      <input type="hidden" {...register("reference")} />
      <TextField
        label={text.name}
        autoComplete="name"
        required
        error={errors.name?.message}
        {...register("name")}
      />
      <TextField
        label={text.phone}
        hint={text.phoneHint}
        prefix="+228"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        required
        error={errors.phone?.message}
        {...register("phone")}
      />
      <TextField
        label={text.email}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      {isVisit && (
        <>
          <TextField
            label={text.date}
            type="date"
            min={today}
            max={lastDay}
            required
            error={errors.preferredDate?.message}
            {...register("preferredDate")}
          />
          <Select
            label={text.period}
            required
            error={errors.preferredPeriod?.message}
            options={DAY_PERIODS.map((period) => ({ value: period, label: text.periods[period] }))}
            {...register("preferredPeriod")}
          />
        </>
      )}
      <TextField
        label={text.message}
        multiline
        rows={4}
        maxLength={MESSAGE_MAX}
        error={errors.message?.message}
        {...register("message")}
      />
      <div>
        <Checkbox label={text.consent} required {...register("consent")} />
        {errors.consent?.message && <p role="alert">{errors.consent.message}</p>}
        <Link href={privacyHref}>{text.privacy}</Link>
      </div>
      <div>
        <Turnstile
          siteKey={turnstileSiteKey}
          onSuccess={(token) => setValue("turnstileToken", token, { shouldValidate: true })}
          onExpire={() => setValue("turnstileToken", "")}
        />
        {errors.turnstileToken?.message && <p role="alert">{errors.turnstileToken.message}</p>}
      </div>
      {failure && <Banner tone="negative">{failure}</Banner>}
      <Button type="submit" loading={pending}>
        {pending ? text.sending : isVisit ? text.submitVisit : text.submitQuestion}
      </Button>
    </Form>
  );
}
