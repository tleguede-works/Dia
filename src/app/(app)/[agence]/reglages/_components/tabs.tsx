import { fr } from "@/i18n/fr";
import { ListFilters, type FilterItem } from "../../_components/list-filters";

export type SettingsTab = "identity" | "domain" | "visits" | "legal";

export type SettingsTabsProps = { base: string; active: SettingsTab };

/** Onglets des réglages (B-53 à B-56). */
export function SettingsTabs({ base, active }: SettingsTabsProps) {
  const text = fr.bo.settings.nav;
  const items: FilterItem[] = [
    {
      id: "identity",
      label: text.identity,
      href: `${base}/reglages`,
      active: active === "identity",
    },
    {
      id: "domain",
      label: text.domain,
      href: `${base}/reglages/domaine`,
      active: active === "domain",
    },
    {
      id: "visits",
      label: text.visits,
      href: `${base}/reglages/visites`,
      active: active === "visits",
    },
    {
      id: "legal",
      label: text.legal,
      href: `${base}/reglages/textes-legaux`,
      active: active === "legal",
    },
  ];
  return <ListFilters items={items} label={fr.bo.settings.title} />;
}
