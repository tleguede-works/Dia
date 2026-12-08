import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { DEFAULT_BRAND_COLOR } from "@/theme/brand";
import { IdentityForm, platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { SettingsPage } from "./_components/settings-page";
import { screen } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.settings.identity.title };

type Props = { params: Promise<{ agence: string }> };

// B-53 : identité et marque (BO-12, PUB-11).
export default screen(async function SettingsIdentityPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "settings.manage")) redirect("/systeme/acces-refuse");

  const settings = await platformData.getSettings(ctx);
  const base = `/${ctx.agency.slug}`;

  return (
    <SettingsPage
      title={fr.bo.settings.identity.title}
      description={ctx.agency.name}
      base={base}
      active="identity"
    >
      <IdentityForm
        agencySlug={ctx.agency.slug}
        defaults={{
          name: settings.name,
          primaryColor: settings.primaryColor ?? DEFAULT_BRAND_COLOR,
          phone: settings.phone ?? "",
          whatsapp: settings.whatsapp ?? "",
          email: settings.email ?? "",
          address: settings.address ?? "",
          openingHours: settings.openingHours ?? "",
        }}
        backHref={`${base}/reglages`}
      />
    </SettingsPage>
  );
});
