import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { SettingsPage } from "../_components/settings-page";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.settings.domain.title };

type Props = { params: Promise<{ agence: string }> };

// B-54 : domaine du site, en lecture seule au MVP (BO-12).
export default screen(async function SettingsDomainPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "settings.manage")) redirect("/systeme/acces-refuse");

  const settings = await platformData.getSettings(ctx);
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.settings.domain;

  return (
    <SettingsPage title={text.title} description={ctx.agency.name} base={base} active="domain">
      <DescriptionList items={[{ label: text.hostname, value: settings.hostname }]} />
      <p>{text.readOnly}</p>
      <p>{text.note}</p>
    </SettingsPage>
  );
});
