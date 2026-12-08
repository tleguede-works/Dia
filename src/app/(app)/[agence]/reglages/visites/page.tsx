import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { platformData, VisitSettingsForm } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { SettingsPage } from "../_components/settings-page";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.settings.visits.title };

type Props = { params: Promise<{ agence: string }> };

// B-55 : mode de visite, frais, délai de réponse et minimum de photos (BO-12).
export default screen(async function SettingsVisitsPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "settings.manage")) redirect("/systeme/acces-refuse");

  const settings = await platformData.getSettings(ctx);
  const base = `/${ctx.agency.slug}`;
  const mode = settings.visitBookingMode === "on_request" ? "on_request" : "contact_only";

  return (
    <SettingsPage
      title={fr.bo.settings.visits.title}
      description={ctx.agency.name}
      base={base}
      active="visits"
    >
      <VisitSettingsForm
        agencySlug={ctx.agency.slug}
        defaults={{
          mode,
          fee: String(settings.defaultVisitFee),
          responseDelay: String(settings.responseDelayHours),
          minPhotos: String(settings.minPhotos),
        }}
        backHref={`${base}/reglages/visites`}
      />
    </SettingsPage>
  );
});
