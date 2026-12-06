import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { SystemPage } from "@/components/dia/SystemPage";
import { fr } from "@/i18n/fr";

export const metadata: Metadata = { title: fr.system.expiredLink.title, robots: { index: false } };

// E-05 : lien d'invitation (7 jours) ou de réinitialisation (1 heure) expiré, utilisé ou invalide.
export default function InvalidLinkPage() {
  return (
    <SystemPage
      kind="notfound"
      title={fr.system.expiredLink.title}
      text={fr.system.expiredLink.text}
      actions={
        <>
          <ButtonLink href="/connexion/mot-de-passe-oublie">{fr.system.actions.newLink}</ButtonLink>
          <ButtonLink href="/connexion" variant="secondary">
            {fr.system.actions.login}
          </ButtonLink>
        </>
      }
    />
  );
}
