"use client";

import { useId, useRef, useState } from "react";
import { fr } from "@/i18n/fr";
import { Control, FieldShell } from "./FieldShell";
import { Button } from "./Button";

export type CopyFieldProps = { label: string; value: string };

export const COPIED_DURATION_MS = 2000;

/** Champ en lecture seule avec bouton de copie ; « Copié » est écrit pendant 2 s, pas seulement montré. */
export function CopyField({ label, value }: CopyFieldProps) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_DURATION_MS);
  };
  return (
    <FieldShell id={id} label={label}>
      <Control>
        <input id={id} readOnly value={value} onFocus={(event) => event.currentTarget.select()} />
        <Button variant="ghost" size="sm" icon={copied ? "check" : "copy"} onClick={copy}>
          <span aria-live="polite">{copied ? fr.copy.done : fr.copy.action}</span>
        </Button>
      </Control>
    </FieldShell>
  );
}
