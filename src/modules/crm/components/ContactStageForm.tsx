"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Button } from "@/components/dia/Button";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { BackOfficeForm, FormFeedback, failureMessage } from "@/components/back-office/form-shell";
import { updateContactStageAction } from "../contact-actions";
import {
  CONTACT_NOTE_MAX,
  CONTACT_STAGES,
  contactStageSchema,
  type ContactStageInput,
} from "../schemas";

export type ContactStageFormProps = {
  agencySlug: string;
  contactId: string;
  currentStage: (typeof CONTACT_STAGES)[number];
  backHref: string;
};

const text = fr.bo.contacts.stage;

/** B-33 : changer l'étape ou ajouter une note (F.5). */
export function ContactStageForm({
  agencySlug,
  contactId,
  currentStage,
  backHref,
}: ContactStageFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<ContactStageInput>({
    resolver: zodResolver(contactStageSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<ContactStageInput>,
    defaultValues: { stage: currentStage, note: "" },
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await updateContactStageAction(agencySlug, contactId, values);
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof ContactStageInput, { message });
        }
        return;
      }
      setFailure(failureMessage(result.error, fr.bo.common.forbidden));
    });
  });

  return (
    <BackOfficeForm onSubmit={submit} noValidate aria-label={text.title}>
      <FormFeedback notice={notice} failure={failure} backHref={backHref} />
      <Select
        label={text.stage}
        options={CONTACT_STAGES.map((value) => ({
          value,
          label: fr.labels.stage[value].label,
        }))}
        error={errors.stage?.message}
        {...register("stage")}
      />
      <TextField
        label={text.note}
        multiline
        rows={4}
        maxLength={CONTACT_NOTE_MAX}
        error={errors.note?.message}
        {...register("note")}
      />
      <Button type="submit" loading={pending}>
        {text.submit}
      </Button>
    </BackOfficeForm>
  );
}
