import type { ReactNode } from "react";
import { PageHeader } from "@/components/dia/PageHeader";
import { Stack } from "../../_components/layout";
import { SettingsTabs, type SettingsTab } from "./tabs";

export type SettingsPageProps = {
  title: string;
  description?: string;
  base: string;
  active: SettingsTab;
  children: ReactNode;
};

/** Cadre commun des écrans de réglages : titre, onglets, contenu. */
export function SettingsPage({ title, description, base, active, children }: SettingsPageProps) {
  return (
    <Stack>
      <PageHeader title={title} description={description} />
      <SettingsTabs base={base} active={active} />
      {children}
    </Stack>
  );
}
