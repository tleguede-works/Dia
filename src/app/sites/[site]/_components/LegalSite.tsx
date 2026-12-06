import { notFound } from "next/navigation";
import { LegalPage } from "@/components/dia/LegalPage";
import { DEFAULT_LEGAL_SECTIONS, DEFAULT_LEGAL_UPDATED } from "@/i18n/legal-default";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { getAgencyByHost, getLegalText } from "@/server/public";

export type LegalSiteProps = {
  kind: "legal_notice" | "privacy" | "terms";
  params: Promise<{ site: string }>;
};

/** P-08 : le texte de l'agence, ou à défaut le texte provisoire de la plateforme avec son nom (PUB-15). */
export async function LegalSite({ kind, params }: LegalSiteProps) {
  const { site } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const own = await getLegalText(agency.id, kind);
  const sections = own
    ? [{ id: "texte", title: fr.site.legalPage.titles[kind], body: own.body.split(/\n{2,}/) }]
    : DEFAULT_LEGAL_SECTIONS[kind](agency.name);
  const updated = formatDate(own?.published_at ?? DEFAULT_LEGAL_UPDATED, agency.timezone);
  return <LegalPage title={fr.site.legalPage.titles[kind]} updated={updated} sections={sections} />;
}
