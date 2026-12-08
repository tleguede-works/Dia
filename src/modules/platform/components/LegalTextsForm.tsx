"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { BackOfficeForm, FormFeedback } from "@/components/back-office/form-shell";
import { Button } from "@/components/dia/Button";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { useSaveAction } from "./use-save-action";
import { saveLegalTextsAction } from "../settings-actions";
import { LEGAL_MAX, legalTextsSchema, type LegalTextsInput } from "../settings-schemas";

export type LegalTextsFormDefaults = {
  legal_notice: string;
  privacy: string;
  terms: string;
};

export type LegalTextsFormProps = {
  agencySlug: string;
  defaults: LegalTextsFormDefaults;
  backHref: string;
};

const text = fr.bo.settings.legal;

/** B-56 : textes légaux ; vide = texte par défaut de la plateforme (PUB-15). */
export function LegalTextsForm({ agencySlug, defaults, backHref }: LegalTextsFormProps) {
  const { register, handleSubmit, setError, formState } = useForm<LegalTextsInput>({
    resolver: zodResolver(legalTextsSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<LegalTextsInput>,
    defaultValues: defaults,
  });
  const errors = formState.errors;
  const { pending, notice, failure, save } = useSaveAction({
    action: (values: LegalTextsInput) => saveLegalTextsAction(agencySlug, values),
    successText: text.done,
    forbiddenText: fr.bo.settings.actions.forbidden,
    setError,
  });

  return (
    <BackOfficeForm onSubmit={handleSubmit(save)} noValidate aria-label={text.title}>
      <FormFeedback notice={notice} failure={failure} backHref={backHref} />
      <p>{text.defaultHint}</p>
      <TextField
        label={text.notice}
        multiline
        rows={6}
        maxLength={LEGAL_MAX}
        error={errors.legal_notice?.message}
        {...register("legal_notice")}
      />
      <TextField
        label={text.privacy}
        multiline
        rows={6}
        maxLength={LEGAL_MAX}
        error={errors.privacy?.message}
        {...register("privacy")}
      />
      <TextField
        label={text.terms}
        multiline
        rows={6}
        maxLength={LEGAL_MAX}
        error={errors.terms?.message}
        {...register("terms")}
      />
      <Button type="submit" loading={pending}>
        {text.submit}
      </Button>
    </BackOfficeForm>
  );
}
