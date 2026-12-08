import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { LegalTextsForm, platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { SettingsPage } from "../_components/settings-page";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.settings.legal.title };

type Props = { params: Promise<{ agence: string }> };

const bodyOf = (
  texts: readonly { kind: "legal_notice" | "privacy" | "terms"; body: string }[],
  kind: "legal_notice" | "privacy" | "terms",
) => texts.find((text) => text.kind === kind)?.body ?? "";

// B-56 : textes légaux de l'agence (BO-12, PUB-15).
export default screen(async function SettingsLegalPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "settings.manage")) redirect("/systeme/acces-refuse");

  const settings = await platformData.getSettings(ctx);
  const base = `/${ctx.agency.slug}`;

  return (
    <SettingsPage
      title={fr.bo.settings.legal.title}
      description={ctx.agency.name}
      base={base}
      active="legal"
    >
      <LegalTextsForm
        agencySlug={ctx.agency.slug}
        defaults={{
          legal_notice: bodyOf(settings.legalTexts, "legal_notice"),
          privacy: bodyOf(settings.legalTexts, "privacy"),
          terms: bodyOf(settings.legalTexts, "terms"),
        }}
        backHref={`${base}/reglages/textes-legaux`}
      />
    </SettingsPage>
  );
});
