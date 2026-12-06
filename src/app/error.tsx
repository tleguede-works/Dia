"use client";

import { Button, ButtonLink } from "@/components/dia/Button";
import { SystemPage } from "@/components/dia/SystemPage";
import { fr } from "@/i18n/fr";

type ErrorPageProps = { error: Error & { digest?: string }; reset: () => void };

// E-03 : panne. Le message du service n'est jamais affiché (errors-and-loading-states.md) ;
// le digest renvoie au journal du serveur.
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <SystemPage
      kind="error"
      code="500"
      detail={error.digest ? fr.system.reference(error.digest) : undefined}
      actions={
        <>
          <Button onClick={reset}>{fr.system.actions.retry}</Button>
          <ButtonLink href="/" variant="secondary">
            {fr.system.actions.home}
          </ButtonLink>
        </>
      }
    />
  );
}
