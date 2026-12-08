"use client";

import { useState, useTransition } from "react";
import type { FieldValues, UseFormSetError } from "react-hook-form";
import { failureMessage } from "@/components/back-office/form-shell";
import { fr } from "@/i18n/fr";
import type { Result } from "@/lib/errors";

export type UseSaveActionOptions<TInput extends FieldValues> = {
  action: (values: TInput) => Promise<Result<{ saved: true }>>;
  successText: string;
  forbiddenText: string;
  setError: UseFormSetError<TInput>;
  conflictText?: string;
};

/** Envoi d'un formulaire de réglages : attente, erreurs de champ, succès et échec normalisé. */
export function useSaveAction<TInput extends FieldValues>({
  action,
  successText,
  forbiddenText,
  setError,
  conflictText,
}: UseSaveActionOptions<TInput>) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const save = (values: TInput) => {
    setNotice(null);
    setFailure(null);
    startTransition(async () => {
      const result = await action(values);
      if (result.ok) return setNotice(`${successText} ${fr.bo.common.notConnected}`);
      if (result.error.kind === "validation") {
        for (const [field, message] of Object.entries(result.error.fields ?? {})) {
          setError(field as Parameters<UseFormSetError<TInput>>[0], { message });
        }
        return;
      }
      setFailure(failureMessage(result.error, forbiddenText, conflictText));
    });
  };

  return { pending, notice, failure, save };
}
