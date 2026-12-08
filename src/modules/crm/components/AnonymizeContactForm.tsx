"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Button, ButtonLink } from "@/components/dia/Button";
import { Checkbox } from "@/components/dia/Checkbox";
import { fr } from "@/i18n/fr";
import { BackOfficeForm, FormFeedback, failureMessage } from "@/components/back-office/form-shell";
import { anonymizeContactAction } from "../contact-actions";
import { anonymizeContactSchema, type AnonymizeContactInput } from "../schemas";

export type AnonymizeContactFormProps = {
  agencySlug: string;
  contactId: string;
  backHref: string;
  listHref: string;
};

const text = fr.bo.contacts.anonymize;

/** B-66 : anonymiser un contact, opération irréversible (H.5, BO-20). */
export function AnonymizeContactForm({
  agencySlug,
  contactId,
  backHref,
  listHref,
}: AnonymizeContactFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<AnonymizeContactInput>({
    resolver: zodResolver(anonymizeContactSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<AnonymizeContactInput>,
    defaultValues: { confirm: false as unknown as true },
  });
  const errors = formState.errors;

  const submit = handleSubmit(() => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await anonymizeContactAction(agencySlug, contactId, { confirm: true });
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        setError("confirm", {
          message: result.error.fields?.confirm ?? text.errors.confirm,
        });
        return;
      }
      setFailure(failureMessage(result.error, fr.bo.common.forbidden));
    });
  });

  return (
    <BackOfficeForm onSubmit={submit} noValidate aria-label={text.title}>
      <FormFeedback notice={notice} failure={failure} backHref={listHref} />
      <p>{text.text}</p>
      <Checkbox
        label={text.confirm}
        aria-describedby={errors.confirm?.message ? "anonymize-confirm-error" : undefined}
        {...register("confirm")}
      />
      {errors.confirm?.message && (
        <p id="anonymize-confirm-error" role="alert">
          {errors.confirm.message}
        </p>
      )}
      <Button type="submit" variant="danger" loading={pending}>
        {text.submit}
      </Button>
      <ButtonLink href={backHref} variant="secondary">
        {fr.bo.common.cancel}
      </ButtonLink>
    </BackOfficeForm>
  );
}
