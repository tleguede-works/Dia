import { fr } from "@/i18n/fr";
import { NavList, type NavItem } from "./NavList";

export type SettingsNavProps = { items: readonly NavItem[]; active?: string };

/** Menu secondaire des réglages : une rubrique par ligne. */
export function SettingsNav({ items, active }: SettingsNavProps) {
  return <NavList items={items} active={active} label={fr.nav.settings} />;
}
