import { fr } from "@/i18n/fr";
import { ListFilters, type FilterItem } from "../../_components/list-filters";

export type CatalogTab = "types" | "features" | "neighborhoods";

export type CatalogTabsProps = { base: string; active: CatalogTab };

/** Onglets du catalogue : types, caractéristiques, quartiers (B-37, B-39, B-41). */
export function CatalogTabs({ base, active }: CatalogTabsProps) {
  const text = fr.bo.catalog.nav;
  const items: FilterItem[] = [
    {
      id: "types",
      label: text.types,
      href: `${base}/catalogue`,
      active: active === "types",
    },
    {
      id: "features",
      label: text.features,
      href: `${base}/catalogue/caracteristiques`,
      active: active === "features",
    },
    {
      id: "neighborhoods",
      label: text.neighborhoods,
      href: `${base}/catalogue/quartiers`,
      active: active === "neighborhoods",
    },
  ];
  return <ListFilters items={items} label={fr.bo.catalog.title} />;
}
