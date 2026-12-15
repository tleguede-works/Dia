"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import {
  BackOfficeFieldset,
  BackOfficeForm,
  BackOfficeRow,
  FormFeedback,
} from "@/components/back-office/form-shell";
import { Button } from "@/components/dia/Button";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { useSaveAction } from "./use-save-action";
import { saveIdentityAction } from "../settings-actions";
import { identitySchema, type IdentityInput } from "../settings-schemas";

export type IdentityFormDefaults = {
  name: string;
  primaryColor: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  openingHours: string;
};

export type IdentityFormProps = {
  agencySlug: string;
  defaults: IdentityFormDefaults;
  backHref: string;
};

const text = fr.bo.settings.identity;

/** B-53 : identité et marque, couleur validée à 4,5:1 côté serveur (ADR-06). */
export function IdentityForm({ agencySlug, defaults, backHref }: IdentityFormProps) {
  const { register, handleSubmit, setError, formState } = useForm<IdentityInput>({
    resolver: zodResolver(identitySchema, undefined, {
      raw: true,
    }) as unknown as Resolver<IdentityInput>,
    defaultValues: defaults,
  });
  const errors = formState.errors;
  const { pending, notice, failure, save } = useSaveAction({
    action: (values: IdentityInput) => saveIdentityAction(agencySlug, values),
    successText: text.done,
    forbiddenText: fr.bo.settings.actions.forbidden,
    setError,
  });

  return (
    <BackOfficeForm onSubmit={handleSubmit(save)} noValidate aria-label={text.title}>
      <FormFeedback notice={notice} failure={failure} backHref={backHref} />
      <p>{text.subtitle}</p>
      <BackOfficeFieldset>
        <legend>{text.groupBrand}</legend>
        <BackOfficeRow>
          <TextField
            label={text.name}
            maxLength={80}
            error={errors.name?.message}
            {...register("name")}
          />
          <TextField
            label={text.primaryColor}
            hint={text.colorHint}
            maxLength={7}
            error={errors.primaryColor?.message}
            {...register("primaryColor")}
          />
        </BackOfficeRow>
      </BackOfficeFieldset>
      <BackOfficeFieldset>
        <legend>{text.groupContact}</legend>
        <BackOfficeRow>
          <TextField
            label={text.phone}
            type="tel"
            inputMode="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <TextField
            label={text.whatsapp}
            type="tel"
            inputMode="tel"
            error={errors.whatsapp?.message}
            {...register("whatsapp")}
          />
        </BackOfficeRow>
        <TextField
          label={text.email}
          type="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label={text.address}
          maxLength={200}
          error={errors.address?.message}
          {...register("address")}
        />
        <TextField
          label={text.openingHours}
          multiline
          rows={2}
          maxLength={200}
          error={errors.openingHours?.message}
          {...register("openingHours")}
        />
      </BackOfficeFieldset>
      <Button type="submit" loading={pending}>
        {text.submit}
      </Button>
    </BackOfficeForm>
  );
}
