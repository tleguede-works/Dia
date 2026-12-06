"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Banner } from "@/components/dia/Banner";
import { Button, type ButtonVariant } from "@/components/dia/Button";
import type { DefFormOutcome } from "@/components/dia/DefForm";
import type { IconName } from "@/components/dia/Icon";
import { Sheet } from "@/components/dia/Sheet";
import { fr } from "@/i18n/fr";

export type ConfirmActionProps = {
  label: string;
  icon?: IconName;
  variant?: ButtonVariant;
  title: string;
  text: string;
  confirmLabel: string;
  /** Champs facultatifs du corps de la feuille (motif obligatoire, raison…). */
  children?: ReactNode;
  /** Server Action liée par la page (agence, élément) ; revérifie le droit côté serveur. */
  action: () => Promise<DefFormOutcome>;
};

/** Action qui demande une confirmation dans une feuille (archiver, publier, désactiver…) : jamais sans confirmer. */
export function ConfirmAction({
  label,
  icon,
  variant = "secondary",
  title,
  text,
  confirmLabel,
  children,
  action,
}: ConfirmActionProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ tone: "positive" | "negative"; text: string } | null>(
    null,
  );

  const run = () =>
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        setMessage({ tone: "positive", text: result.data.message ?? fr.defForm.demoSaved });
        setOpen(false);
        router.refresh();
        return;
      }
      const first = Object.values(result.error.fields ?? {})[0];
      setMessage({
        tone: "negative",
        text:
          first ?? (result.error.kind === "forbidden" ? fr.defForm.forbidden : fr.defForm.failed),
      });
      setOpen(false);
    });

  return (
    <>
      <Button variant={variant} icon={icon} onClick={() => setOpen(true)}>
        {label}
      </Button>
      {message && (
        <Banner tone={message.tone} onClose={() => setMessage(null)}>
          {message.text}
        </Banner>
      )}
      <Sheet
        open={open}
        title={title}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {fr.bo.common.cancel}
            </Button>
            <Button
              variant={variant === "danger" ? "danger" : "primary"}
              loading={pending}
              onClick={run}
            >
              {confirmLabel}
            </Button>
          </>
        }
      >
        <p>{text}</p>
        {children}
      </Sheet>
    </>
  );
}
