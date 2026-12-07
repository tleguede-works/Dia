"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Banner } from "@/components/dia/Banner";
import { Button, ButtonLink } from "@/components/dia/Button";
import { Stepper } from "@/components/dia/Stepper";
import { fr } from "@/i18n/fr";
import { savePropertyAction } from "../actions";
import { propertySchema, type PropertyInput } from "../schemas";
import { PropertyFormFields } from "./property-form-fields";
import { Actions, Form, Nav } from "./property-form-shell";
import type { PropertyFormProps } from "./property-form-types";
import { usePropertyPhotos } from "./use-property-photos";

export type { PropertyFormDefaults, PropertyFormProps } from "./property-form-types";

const text = fr.bo.properties.form;
const STEPS = text.steps;

const FIELDS: readonly (readonly (keyof PropertyInput)[])[] = [
  ["title", "transaction", "typeId", "neighborhoodId"],
  ["price", "period", "description", "advanceMonths", "depositMonths"],
  ["featureIds"],
  [],
  ["landmark", "address", "accessNotes"],
];

/** B-12 et B-13 : assistant en cinq étapes (BO-02). En E6, l'enregistrement est simulé (E7). */
export function PropertyForm({
  agencySlug,
  mode,
  propertyId,
  defaults,
  types,
  neighborhoods,
  features,
  minPhotos,
  canPublish,
  requireMinPhotos = false,
  initialPhotoCount = 0,
  listHref,
  backHref,
  backLabel,
}: PropertyFormProps) {
  const [step, setStep] = useState(0);
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const { register, handleSubmit, trigger, setValue, setError, formState } = useForm<PropertyInput>(
    {
      resolver: zodResolver(propertySchema, undefined, {
        raw: true,
      }) as unknown as Resolver<PropertyInput>,
      defaultValues: { ...defaults, photoCount: initialPhotoCount },
    },
  );
  const errors = formState.errors;
  const last = step === STEPS.length - 1;
  const { photos, totalPhotos, addPhotos, removePhoto } = usePropertyPhotos(
    initialPhotoCount,
    setValue,
  );

  const next = async () => {
    const fields = FIELDS[step];
    if (step === 3 && totalPhotos < 1) {
      setError("photoCount", { message: text.errors.photos });
      return;
    }
    if (fields && fields.length > 0 && !(await trigger(fields))) return;
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const submitWith = (publish: boolean) =>
    handleSubmit((values) => {
      setNotice(null);
      setFailure(null);
      if (requireMinPhotos && totalPhotos < minPhotos) {
        setError("photoCount", { message: text.errors.photos });
        return;
      }
      startTransition(async () => {
        const result = await savePropertyAction(agencySlug, values, {
          id: mode === "edit" ? propertyId : undefined,
          publish,
        });
        if (result.ok) return setNotice(`${text.published} ${fr.bo.common.notConnected}`);
        if (result.error.kind === "validation") {
          for (const [field, message] of Object.entries(result.error.fields ?? {})) {
            setError(field as keyof PropertyInput, { message });
          }
          return;
        }
        setFailure(
          result.error.kind === "forbidden"
            ? fr.bo.properties.actions.forbidden
            : fr.bo.common.failure,
        );
      });
    })();

  return (
    <Form
      noValidate
      aria-label={mode === "create" ? text.titleCreate : text.titleEdit}
      onSubmit={(event) => event.preventDefault()}
    >
      <Stepper steps={STEPS} current={step} />
      {notice && <Banner tone="positive">{notice}</Banner>}
      {failure && <Banner tone="negative">{failure}</Banner>}
      <PropertyFormFields
        step={step}
        register={register}
        errors={errors}
        types={types}
        neighborhoods={neighborhoods}
        features={features}
        photos={photos}
        totalPhotos={totalPhotos}
        minPhotos={minPhotos}
        initialPhotoCount={initialPhotoCount}
        onAddPhotos={addPhotos}
        onRemovePhoto={removePhoto}
      />
      <Nav>
        <div>
          {step > 0 ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStep((current) => current - 1)}
            >
              {text.back}
            </Button>
          ) : (
            <ButtonLink variant="secondary" href={backHref ?? listHref}>
              {backLabel ?? fr.bo.properties.backToList}
            </ButtonLink>
          )}
        </div>
        <Actions>
          {last && (
            <Button
              type="button"
              variant="secondary"
              loading={pending}
              onClick={() => submitWith(false)}
            >
              {mode === "create" ? text.saveDraft : text.save}
            </Button>
          )}
          {last && canPublish ? (
            <Button type="button" loading={pending} onClick={() => submitWith(true)}>
              {text.publish}
            </Button>
          ) : (
            <Button type="button" onClick={next}>
              {text.next}
            </Button>
          )}
        </Actions>
      </Nav>
      <p>{text.draftNote}</p>
    </Form>
  );
}
