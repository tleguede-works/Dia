import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { SystemPage } from "@/components/dia/SystemPage";
import { fr } from "@/i18n/fr";

export const metadata: Metadata = { title: fr.system.notfound.title, robots: { index: false } };

// E-01 : adresse invalide, bien masqué, archivé, loué ou vendu, domaine inconnu (TRA-01).
export default function NotFound() {
  return (
    <SystemPage
      kind="notfound"
      code="404"
      actions={<ButtonLink href="/">{fr.system.actions.home}</ButtonLink>}
    />
  );
}
