"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Button } from "@/components/dia/Button";
import { Checkbox } from "@/components/dia/Checkbox";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { saveTypeAction } from "../catalog-actions";
import { typeSchema, TYPE_NAME_MAX, type TypeInput } from "../schemas-catalog";
import { FormFeedback, BackOfficeForm } from "@/components/back-office/form-shell";

export type TypeFormDefaults = { name: string; icon: string; isActive: boolean };

export type TypeFormProps = {
  agencySlug: string;
  mode: "create" | "edit";
  typeId?: string;
  defaults: TypeFormDefaults;
  backHref: string;
};

const text = fr.bo.catalog.types.form;
const ICONS = Object.entries(fr.bo.catalog.icons).map(([value, label]) => ({ value, label }));

/** B-38 : créer ou modifier un type de bien (BO-06). */
export function TypeForm({ agencySlug, mode, typeId, defaults, backHref }: TypeFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<TypeInput>({
    resolver: zodResolver(typeSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<TypeInput>,
    defaultValues: defaults,
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await saveTypeAction(agencySlug, values, { id: typeId });
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof TypeInput, { message });
        }
        return;
      }
      setFailure(
        result.error.kind === "forbidden" ? fr.bo.catalog.actions.forbidden : fr.bo.common.failure,
      );
    });
  });

  return (
    <BackOfficeForm
      onSubmit={submit}
      noValidate
      aria-label={mode === "create" ? text.titleCreate : text.titleEdit}
    >
      <FormFeedback notice={notice} failure={failure} backHref={backHref} />
      <TextField
        label={text.name}
        maxLength={TYPE_NAME_MAX}
        error={errors.name?.message}
        {...register("name")}
      />
      <Select
        label={text.icon}
        options={ICONS}
        error={errors.icon?.message}
        {...register("icon")}
      />
      <Checkbox label={text.active} {...register("isActive")} />
      <Button type="submit" loading={pending}>
        {mode === "create" ? text.submitCreate : text.submitEdit}
      </Button>
    </BackOfficeForm>
  );
}
