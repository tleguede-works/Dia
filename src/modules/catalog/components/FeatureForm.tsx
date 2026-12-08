"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Button } from "@/components/dia/Button";
import { Checkbox } from "@/components/dia/Checkbox";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { saveFeatureAction } from "../catalog-actions";
import {
  FEATURE_CATEGORIES,
  FEATURE_VALUE_TYPES,
  featureSchema,
  FEATURE_NAME_MAX,
  UNIT_MAX,
  type FeatureInput,
} from "../schemas-catalog";
import { FormFeedback, BackOfficeForm } from "@/components/back-office/form-shell";

export type FeatureFormDefaults = {
  name: string;
  icon: string;
  valueType: "bool" | "number" | "text";
  unit: string;
  category: "interior" | "exterior" | "security" | "documents";
  isFilterable: boolean;
  isActive: boolean;
};

export type FeatureFormProps = {
  agencySlug: string;
  mode: "create" | "edit";
  featureId?: string;
  defaults: FeatureFormDefaults;
  backHref: string;
};

const text = fr.bo.catalog.features.form;
const ICONS = Object.entries(fr.bo.catalog.icons).map(([value, label]) => ({ value, label }));

/** B-40 : créer ou modifier une caractéristique (BO-06). */
export function FeatureForm({ agencySlug, mode, featureId, defaults, backHref }: FeatureFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<FeatureInput>({
    resolver: zodResolver(featureSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<FeatureInput>,
    defaultValues: defaults,
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await saveFeatureAction(agencySlug, values, { id: featureId });
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof FeatureInput, { message });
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
        maxLength={FEATURE_NAME_MAX}
        error={errors.name?.message}
        {...register("name")}
      />
      <Select
        label={text.icon}
        options={ICONS}
        error={errors.icon?.message}
        {...register("icon")}
      />
      <Select
        label={text.valueType}
        options={FEATURE_VALUE_TYPES.map((value) => ({
          value,
          label: fr.labels.featureType[value],
        }))}
        error={errors.valueType?.message}
        {...register("valueType")}
      />
      <TextField
        label={text.unit}
        maxLength={UNIT_MAX}
        error={errors.unit?.message}
        {...register("unit")}
      />
      <Select
        label={text.category}
        options={FEATURE_CATEGORIES.map((value) => ({
          value,
          label: fr.labels.featureCategory[value],
        }))}
        error={errors.category?.message}
        {...register("category")}
      />
      <Checkbox label={text.filterable} {...register("isFilterable")} />
      <Checkbox label={text.active} {...register("isActive")} />
      <Button type="submit" loading={pending}>
        {mode === "create" ? text.submitCreate : text.submitEdit}
      </Button>
    </BackOfficeForm>
  );
}
