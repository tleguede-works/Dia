"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { Button } from "@/components/dia/Button";
import { PasswordField } from "@/components/dia/PasswordField";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { updateProfileAction } from "../actions";
import { profileSchema, type ProfileInput } from "../schemas";

export type ProfileFormProps = { defaults: { name: string; phone: string } };

const Form = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));
const text = fr.bo.profile;

/** B-08 : nom, téléphone et mot de passe. Un mot de passe vide laisse l'actuel en place. */
export function ProfileForm({ defaults }: ProfileFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const { register, control, handleSubmit, setError, formState } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<ProfileInput>,
    defaultValues: { ...defaults, password: "" },
  });
  const errors = formState.errors;
  const submit = handleSubmit((values) => {
    setNotice(null);
    startTransition(async () => {
      const result = await updateProfileAction(values);
      if (result.ok) return setNotice(`${text.saved} ${text.demoNote}`);
      for (const [field, message] of Object.entries(result.error.fields ?? {}))
        setError(field as keyof ProfileInput, { message });
    });
  });
  return (
    <Form onSubmit={submit} noValidate aria-label={text.editTitle}>
      {notice && <Banner tone="positive">{notice}</Banner>}
      <TextField
        label={text.name}
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <TextField
        label={text.phone}
        type="tel"
        autoComplete="tel"
        prefix="+228"
        error={errors.phone?.message}
        {...register("phone")}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <PasswordField
            label={text.password}
            hint={text.passwordHint}
            showRules
            autoComplete="new-password"
            error={errors.password?.message}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Button type="submit" loading={pending}>
        {text.save}
      </Button>
    </Form>
  );
}
