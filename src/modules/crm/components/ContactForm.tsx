"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Button } from "@/components/dia/Button";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { BackOfficeForm, FormFeedback, failureMessage } from "@/components/back-office/form-shell";
import { saveContactAction } from "../contact-actions";
import { CONTACT_NAME_MAX, contactSchema, type ContactInput } from "../schemas";

export type ContactFormDefaults = { name: string; phone: string; email: string };

export type ContactFormProps = {
  agencySlug: string;
  mode: "create" | "edit";
  contactId?: string;
  defaults: ContactFormDefaults;
  contactsBase: string;
  backHref: string;
};

const text = fr.bo.contacts.form;

/** B-32 : ajouter ou modifier un contact (H.5, VIS-06). */
export function ContactForm({
  agencySlug,
  mode,
  contactId,
  defaults,
  contactsBase,
  backHref,
}: ContactFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [duplicateOf, setDuplicateOf] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<ContactInput>,
    defaultValues: defaults,
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    setDuplicateOf(null);
    startTransition(async () => {
      const result = await saveContactAction(agencySlug, values, { id: contactId });
      if (result.ok) {
        if ("duplicateOf" in result.data) return setDuplicateOf(result.data.duplicateOf);
        return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      }
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof ContactInput, { message });
        }
        return;
      }
      setFailure(failureMessage(result.error, fr.bo.common.forbidden));
    });
  });

  return (
    <BackOfficeForm
      onSubmit={submit}
      noValidate
      aria-label={mode === "create" ? text.titleCreate : text.titleEdit}
    >
      <FormFeedback
        notice={notice}
        failure={failure}
        backHref={backHref}
        duplicate={
          duplicateOf
            ? {
                href: `${contactsBase}/${duplicateOf}`,
                title: text.duplicate,
                label: text.openExisting,
              }
            : null
        }
      />
      <TextField
        label={text.name}
        maxLength={CONTACT_NAME_MAX}
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <TextField
        label={text.phone}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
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
      <Button type="submit" loading={pending}>
        {mode === "create" ? text.submitCreate : text.submitEdit}
      </Button>
    </BackOfficeForm>
  );
}
