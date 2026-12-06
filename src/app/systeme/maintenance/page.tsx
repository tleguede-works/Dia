import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { SystemPage } from "@/components/dia/SystemPage";
import { fr } from "@/i18n/fr";

export const metadata: Metadata = { title: fr.system.maintenance.title, robots: { index: false } };

// E-04 : le proxy y réécrit toute requête quand MAINTENANCE_MODE=1.
export default function MaintenancePage() {
  return (
    <SystemPage
      kind="maintenance"
      actions={<ButtonLink href="/">{fr.system.actions.retry}</ButtonLink>}
    />
  );
}
