"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { Banner } from "@/components/dia/Banner";
import { Button } from "@/components/dia/Button";
import { Checkbox } from "@/components/dia/Checkbox";
import { Sheet } from "@/components/dia/Sheet";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { deleteNeighborhoodAction, saveNeighborhoodAction } from "../catalog-actions";
import {
  neighborhoodSchema,
  NEIGHBORHOOD_NAME_MAX,
  type NeighborhoodInput,
} from "../schemas-catalog";
import { FormFeedback, BackOfficeForm } from "@/components/back-office/form-shell";

export type NeighborhoodFormDefaults = { name: string; isActive: boolean };

export type NeighborhoodFormProps = {
  agencySlug: string;
  mode: "create" | "edit";
  neighborhoodId?: string;
  defaults: NeighborhoodFormDefaults;
  backHref: string;
};

const text = fr.bo.catalog.neighborhoods.form;
const deleteText = fr.bo.catalog.neighborhoods.delete;

/** B-42 : créer ou modifier un quartier ; suppression refusée s'il est utilisé (BO-19). */
export function NeighborhoodForm({
  agencySlug,
  mode,
  neighborhoodId,
  defaults,
  backHref,
}: NeighborhoodFormProps) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState } = useForm<NeighborhoodInput>({
    resolver: zodResolver(neighborhoodSchema, undefined, {
      raw: true,
    }) as unknown as Resolver<NeighborhoodInput>,
    defaultValues: defaults,
  });
  const errors = formState.errors;

  const submit = handleSubmit((values) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await saveNeighborhoodAction(agencySlug, values, { id: neighborhoodId });
      if (result.ok) return setNotice(`${text.done} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as keyof NeighborhoodInput, { message });
        }
        return;
      }
      setFailure(
        result.error.kind === "forbidden" ? fr.bo.catalog.actions.forbidden : fr.bo.common.failure,
      );
    });
  });

  const remove = () => {
    setDeleteError(null);
    startTransition(async () => {
      const result = await deleteNeighborhoodAction(agencySlug, neighborhoodId ?? "");
      if (result.ok) {
        setDeleteOpen(false);
        return setNotice(`${deleteText.done} ${fr.bo.common.notConnected}`);
      }
      setDeleteError(
        result.error.kind === "conflict"
          ? deleteText.used
          : result.error.kind === "forbidden"
            ? fr.bo.catalog.actions.forbidden
            : fr.bo.common.failure,
      );
    });
  };

  return (
    <>
      <BackOfficeForm
        onSubmit={submit}
        noValidate
        aria-label={mode === "create" ? text.titleCreate : text.titleEdit}
      >
        <FormFeedback notice={notice} failure={failure} backHref={backHref} />
        <TextField
          label={text.name}
          maxLength={NEIGHBORHOOD_NAME_MAX}
          error={errors.name?.message}
          {...register("name")}
        />
        <Checkbox label={text.active} {...register("isActive")} />
        <Button type="submit" loading={pending}>
          {mode === "create" ? text.submitCreate : text.submitEdit}
        </Button>
        {mode === "edit" && (
          <Button type="button" variant="danger" icon="trash" onClick={() => setDeleteOpen(true)}>
            {deleteText.label}
          </Button>
        )}
      </BackOfficeForm>
      <Sheet
        open={deleteOpen}
        variant="modal"
        title={deleteText.label}
        onClose={() => setDeleteOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              {fr.bo.common.cancel}
            </Button>
            <Button variant="danger" loading={pending} onClick={remove}>
              {deleteText.label}
            </Button>
          </>
        }
      >
        <p>{deleteText.confirm}</p>
        {deleteError && <Banner tone="negative">{deleteError}</Banner>}
      </Sheet>
    </>
  );
}
