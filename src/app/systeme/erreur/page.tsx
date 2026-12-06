import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { SystemPage } from "@/components/dia/SystemPage";
import { fr } from "@/i18n/fr";

export const metadata: Metadata = { title: fr.system.error.title, robots: { index: false } };

// E-03 atteignable directement (démonstration, redirection serveur) : page statique, sans donnée.
export default function ErrorSystemPage() {
  return (
    <SystemPage
      kind="error"
      code="500"
      actions={
        <>
          <ButtonLink href="">{fr.system.actions.retry}</ButtonLink>
          <ButtonLink href="/" variant="secondary">
            {fr.system.actions.home}
          </ButtonLink>
        </>
      }
    />
  );
}
