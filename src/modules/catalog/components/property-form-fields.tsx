"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { styled } from "@mui/material/styles";
import { Checkbox } from "@/components/dia/Checkbox";
import { PhotoUploader, type UploaderItem } from "@/components/dia/PhotoUploader";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { MAX_PHOTOS, type PropertyInput } from "../schemas";
import { PropertyPriceFields } from "./property-price-fields";

export type PropertyFormFieldsProps = {
  step: number;
  register: UseFormRegister<PropertyInput>;
  errors: FieldErrors<PropertyInput>;
  types: readonly { value: string; label: string }[];
  neighborhoods: readonly { value: string; label: string }[];
  features: readonly { value: string; label: string }[];
  photos: readonly UploaderItem[];
  totalPhotos: number;
  minPhotos: number;
  initialPhotoCount: number;
  onAddPhotos: (files: File[]) => void;
  onRemovePhoto: (id: UploaderItem["id"]) => void;
};

const text = fr.bo.properties.form;

const StepFields = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
}));
const Choices = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(2),
  gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
}));

/** B-12, B-13 : contenu de l'étape courante de l'assistant ; l'orchestration reste dans PropertyForm. */
export function PropertyFormFields({
  step,
  register,
  errors,
  types,
  neighborhoods,
  features,
  photos,
  totalPhotos,
  minPhotos,
  initialPhotoCount,
  onAddPhotos,
  onRemovePhoto,
}: PropertyFormFieldsProps) {
  if (step === 0) {
    return (
      <StepFields>
        <TextField
          label={text.title}
          maxLength={120}
          error={errors.title?.message}
          {...register("title")}
        />
        <Select
          label={text.transaction}
          options={[
            { value: "rent", label: text.transactions.rent },
            { value: "sale", label: text.transactions.sale },
          ]}
          error={errors.transaction?.message}
          {...register("transaction")}
        />
        <Select
          label={text.type}
          options={types}
          error={errors.typeId?.message}
          {...register("typeId")}
        />
        <Select
          label={text.neighborhood}
          options={neighborhoods}
          error={errors.neighborhoodId?.message}
          {...register("neighborhoodId")}
        />
      </StepFields>
    );
  }

  if (step === 1) return <PropertyPriceFields register={register} errors={errors} />;

  if (step === 2) {
    return (
      <StepFields>
        <p>{text.featuresHint}</p>
        <Choices>
          {features.map((feature) => (
            <Checkbox
              key={feature.value}
              label={feature.label}
              value={feature.value}
              {...register("featureIds")}
            />
          ))}
        </Choices>
      </StepFields>
    );
  }

  if (step === 3) {
    return (
      <StepFields>
        <p>{text.coverHint}</p>
        <PhotoUploader
          items={photos}
          max={MAX_PHOTOS}
          onAdd={onAddPhotos}
          onRemove={onRemovePhoto}
        />
        {errors.photoCount?.message && <p role="alert">{errors.photoCount.message}</p>}
        <p>{text.photosCount(totalPhotos, minPhotos, MAX_PHOTOS)}</p>
        {initialPhotoCount > 0 && <p>{text.existingPhotos(initialPhotoCount)}</p>}
      </StepFields>
    );
  }

  return (
    <StepFields>
      <TextField
        label={text.landmark}
        hint={text.landmarkHint}
        maxLength={120}
        error={errors.landmark?.message}
        {...register("landmark")}
      />
      <TextField
        label={text.address}
        hint={text.addressHint}
        maxLength={200}
        error={errors.address?.message}
        {...register("address")}
      />
      <TextField
        label={text.accessNotes}
        multiline
        rows={3}
        maxLength={500}
        error={errors.accessNotes?.message}
        {...register("accessNotes")}
      />
    </StepFields>
  );
}
