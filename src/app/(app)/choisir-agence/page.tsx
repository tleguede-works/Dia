import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { EmptyState } from "@/components/dia/EmptyState";
import { fr } from "@/i18n/fr";
import { requireSession } from "@/server/auth";
import { AgencyList } from "./AgencyList";

export const metadata: Metadata = { title: fr.bo.auth.chooseAgency };

// B-68 : choisir l'agence quand on en a plusieurs ; une seule agence ouvre directement (BO-23).
async function ChooseAgency() {
  const session = await requireSession();
  if (session.memberships.length === 1) redirect(`/${session.memberships[0]!.agency.slug}`);
  if (session.memberships.length === 0) {
    return <EmptyState title={fr.bo.auth.noAgency} />;
  }
  return <AgencyList memberships={session.memberships} />;
}

export default function ChooseAgencyPage() {
  return (
    <Suspense fallback={null}>
      <ChooseAgency />
    </Suspense>
  );
}
