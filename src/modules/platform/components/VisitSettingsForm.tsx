"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { BackOfficeForm, FormFeedback } from "@/components/back-office/form-shell";
import { Button } from "@/components/dia/Button";
import { ReasonChooser } from "@/components/dia/ReasonChooser";
import { Sheet } from "@/components/dia/Sheet";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { saveVisitSettingsAction } from "../settings-actions";
import { VISIT_MODES, visitSettingsSchema, type VisitSettingsInput } from "../settings-schemas";
import { useSaveAction } from "./use-save-action";

export type VisitSettingsFormDefaults = {
  mode: "contact_only" | "on_request";
  fee: string;
  responseDelay: string;
  minPhotos: string;
};

export type VisitSettingsFormProps = {
  agencySlug: string;
  defaults: VisitSettingsFormDefaults;
  backHref: string;
};

const text = fr.bo.settings.visits;

/** B-55 : mode de visite, frais, délai de réponse et minimum de photos (VIS-02, VIS-10). */
export function VisitSettingsForm({ agencySlug, defaults, backHref }: VisitSettingsFormProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [waiting, setWaiting] = useState<VisitSettingsInput | null>(null);
  const { register, handleSubmit, setValue, setError, formState } = useForm<VisitSettingsInput>({
    resolver: zodResolver(visitSettingsSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<VisitSettingsInput>,
    defaultValues: defaults,
  });
  const errors = formState.errors;
  const { pending, notice, failure, save } = useSaveAction({
    action: (values: VisitSettingsInput) => saveVisitSettingsAction(agencySlug, values),
    successText: text.done,
    forbiddenText: fr.bo.settings.actions.forbidden,
    setError,
  });

  const submit = handleSubmit((values) => {
    if (values.mode !== defaults.mode) {
      setWaiting(values);
      setConfirmOpen(true);
      return;
    }
    save(values);
  });

  return (
    <>
      <BackOfficeForm onSubmit={submit} noValidate aria-label={text.title}>
        <FormFeedback notice={notice} failure={failure} backHref={backHref} />
        <ReasonChooser
          legend={text.mode}
          name="visit-mode"
          defaultValue={defaults.mode}
          describedBy={errors.mode?.message ? "visit-mode-error" : undefined}
          onChange={(value) =>
            setValue("mode", value as VisitSettingsInput["mode"], { shouldValidate: true })
          }
          options={VISIT_MODES.map((value) => ({ value, label: text.modes[value] }))}
        />
        <p>{text.slotsUnavailable}</p>
        {errors.mode?.message && (
          <p id="visit-mode-error" role="alert">
            {errors.mode.message}
          </p>
        )}
        <TextField
          label={text.fee}
          hint={text.feeHint}
          inputMode="numeric"
          suffix="FCFA"
          error={errors.fee?.message}
          {...register("fee")}
        />
        <TextField
          label={text.responseDelay}
          inputMode="numeric"
          error={errors.responseDelay?.message}
          {...register("responseDelay")}
        />
        <TextField
          label={text.minPhotos}
          inputMode="numeric"
          error={errors.minPhotos?.message}
          {...register("minPhotos")}
        />
        <Button type="submit" loading={pending}>
          {text.submit}
        </Button>
      </BackOfficeForm>
      <Sheet
        open={confirmOpen}
        variant="modal"
        title={text.confirmTitle}
        onClose={() => setConfirmOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              {fr.bo.common.cancel}
            </Button>
            <Button
              loading={pending}
              onClick={() => {
                setConfirmOpen(false);
                if (waiting) save(waiting);
              }}
            >
              {text.confirm}
            </Button>
          </>
        }
      >
        <p>{text.confirmText}</p>
      </Sheet>
    </>
  );
}
