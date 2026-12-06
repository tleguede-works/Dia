import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { SystemPage } from "@/components/dia/SystemPage";
import { fr } from "@/i18n/fr";

export const metadata: Metadata = { title: fr.system.forbidden.title, robots: { index: false } };

// E-02 : un appel direct sans droit (G.2) y est renvoyé par le serveur.
export default function ForbiddenPage() {
  return (
    <SystemPage
      kind="forbidden"
      code="403"
      actions={<ButtonLink href="/">{fr.system.actions.home}</ButtonLink>}
    />
  );
}
