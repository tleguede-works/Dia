"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import {
  allFields,
  emptyValue,
  schemaFromFields,
  type FieldDef,
  type FormStep,
} from "@/lib/forms/fields";
import type { Result } from "@/lib/errors";
import { v } from "@/theme/vars";
import { Banner } from "./Banner";
import { Button, ButtonLink } from "./Button";
import { Checkbox } from "./Checkbox";
import { PhotoUploader } from "./PhotoUploader";
import { ReasonChooser } from "./ReasonChooser";
import { Select } from "./Select";
import { Stepper } from "./Stepper";
import { TextField } from "./TextField";

export type DefFormOutcome = Result<{ message?: string; redirectTo?: string }>;

export type DefFormProps = {
  /** Une étape = un formulaire simple ; plusieurs = assistant (B-12, B-13). */
  steps: readonly FormStep[];
  defaults?: Record<string, string | boolean | number>;
  action: (input: unknown) => Promise<DefFormOutcome>;
  submitLabel: string;
  title: string;
  cancelHref?: string;
  cancelLabel?: string;
};

const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  maxWidth: "44rem",
  color: v("ink"),
}));
const Fields = styled("div")(({ theme }) => ({ display: "grid", gap: theme.spacing(5) }));
const Actions = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
}));

type Values = Record<string, string | boolean | number>;

/**
 * Formulaire (ou assistant) piloté par des définitions de champs : les champs, le schéma zod partagé
 * avec la Server Action et les messages viennent des mêmes définitions (forms.md).
 */
export function DefForm({
  steps,
  defaults = {},
  action,
  submitLabel,
  title,
  cancelHref,
  cancelLabel,
}: DefFormProps) {
  const router = useRouter();
  const fields = allFields(steps);
  const [step, setStep] = useState(0);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schemaFromFields(fields), undefined, {
      raw: true,
    }) as unknown as Resolver<Values>,
    defaultValues: Object.fromEntries(
      fields.map((f) => [f.name, defaults[f.name] ?? emptyValue(f)]),
    ),
    shouldUnregister: false,
  });
  const { register, handleSubmit, setValue, setError, trigger, watch, formState } = form;
  const errors = formState.errors;
  const last = step === steps.length - 1;

  const submit = handleSubmit((values) => {
    setMessage(null);
    setFailure(null);
    startTransition(async () => {
      const result = await action(values);
      if (result.ok) {
        if (result.data.redirectTo) router.push(result.data.redirectTo);
        else setMessage(result.data.message ?? fr.defForm.demoSaved);
        return;
      }
      const { error } = result;
      if (error.kind === "validation" && error.fields) {
        for (const [name, text] of Object.entries(error.fields)) setError(name, { message: text });
        return;
      }
      setFailure(error.kind === "forbidden" ? fr.defForm.forbidden : fr.defForm.failed);
    });
  });

  async function next() {
    if (await trigger(steps[step]!.fields.map((f) => f.name))) setStep(step + 1);
  }

  const err = (name: string) => errors[name]?.message as string | undefined;

  function renderField(def: FieldDef) {
    const common = { label: def.label, hint: def.hint, error: err(def.name) };
    switch (def.kind) {
      case "textarea":
        return (
          <TextField
            key={def.name}
            {...common}
            multiline
            rows={4}
            maxLength={def.max}
            {...register(def.name)}
          />
        );
      case "select":
        return (
          <Select
            key={def.name}
            {...common}
            options={[{ value: "", label: "—" }, ...(def.options ?? [])]}
            {...register(def.name)}
          />
        );
      case "radio":
        return (
          <div key={def.name}>
            <ReasonChooser
              legend={def.label}
              name={def.name}
              options={def.options ?? []}
              defaultValue={String(watch(def.name) ?? "")}
              onChange={(value) => setValue(def.name, value, { shouldValidate: true })}
            />
            {err(def.name) && <p role="alert">{err(def.name)}</p>}
          </div>
        );
      case "checkbox":
        return (
          <div key={def.name}>
            <Checkbox label={def.label} {...register(def.name)} />
            {err(def.name) && <p role="alert">{err(def.name)}</p>}
          </div>
        );
      case "photos": {
        const count = Number(watch(def.name) ?? 0);
        return (
          <div key={def.name}>
            <PhotoUploader
              items={Array.from({ length: count }, (_, i) => ({
                id: i,
                alt: fr.defForm.photoAlt(i + 1),
              }))}
              max={30}
              onAdd={(files) => setValue(def.name, count + files.length, { shouldValidate: true })}
              onRemove={() => setValue(def.name, Math.max(count - 1, 0), { shouldValidate: true })}
            />
            {err(def.name) && <p role="alert">{err(def.name)}</p>}
          </div>
        );
      }
      default:
        return (
          <TextField
            key={def.name}
            {...common}
            type={
              def.kind === "number"
                ? "text"
                : def.kind === "phone"
                  ? "tel"
                  : def.kind === "color"
                    ? "color"
                    : def.kind
            }
            inputMode={def.kind === "number" ? "numeric" : undefined}
            prefix={def.prefix ?? (def.kind === "phone" ? "+228" : undefined)}
            suffix={def.suffix}
            placeholder={def.placeholder}
            maxLength={def.kind === "text" ? def.max : undefined}
            {...register(def.name)}
          />
        );
    }
  }

  return (
    <Form onSubmit={submit} noValidate aria-label={title}>
      {steps.length > 1 && (
        <>
          <Stepper steps={steps.map((s) => s.title)} current={step} />
          <p aria-live="polite">{fr.defForm.step(step + 1, steps.length)}</p>
        </>
      )}
      {message && <Banner tone="positive">{message}</Banner>}
      {failure && <Banner tone="negative">{failure}</Banner>}
      <Fields>{steps[step]!.fields.map(renderField)}</Fields>
      <Actions>
        {step > 0 && (
          <Button type="button" variant="secondary" onClick={() => setStep(step - 1)}>
            {fr.defForm.previous}
          </Button>
        )}
        {last ? (
          <Button key="submit" type="submit" loading={pending}>
            {submitLabel}
          </Button>
        ) : (
          <Button key="next" type="button" onClick={next}>
            {fr.defForm.next}
          </Button>
        )}
        {cancelHref && (
          <ButtonLink href={cancelHref} variant="ghost">
            {cancelLabel ?? fr.bo.common.cancel}
          </ButtonLink>
        )}
      </Actions>
    </Form>
  );
}
