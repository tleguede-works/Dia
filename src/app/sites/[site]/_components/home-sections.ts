// Rubriques de l'accueil P-01 (PUB-01) : ordre d'affichage et regroupement des rubriques d'un seul bien.
export const SECTION_ORDER = ["featured", "new", "rent", "sale", "land"] as const;
export type SectionKey = (typeof SECTION_ORDER)[number];
const ROW_MAX_SECTIONS = 3;

/** Rubriques consécutives d'un seul bien (hors « À la une ») regroupées sur une ligne : pas de colonnes vides. */
export function groupSections(
  keys: readonly SectionKey[],
  sections: Record<SectionKey, readonly unknown[]>,
) {
  const groups: SectionKey[][] = [];
  for (const key of keys) {
    const last = groups.at(-1);
    const single = key !== "featured" && sections[key].length === 1;
    const lastSingle = last && last[0] !== "featured" && sections[last[0]].length === 1;
    if (single && last && lastSingle && last.length < ROW_MAX_SECTIONS) last.push(key);
    else groups.push([key]);
  }
  return groups;
}
