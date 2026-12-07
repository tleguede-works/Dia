import type { FeatureItem, NeighborhoodItem, TypeItem } from "@/modules/catalog";

export type Option = { value: string; label: string };

/** Seules les entrées actives du catalogue sont proposées dans l'assistant (B-12, B-13). */
export function toOptions(rows: readonly (TypeItem | NeighborhoodItem | FeatureItem)[]): Option[] {
  return rows.filter((row) => row.isActive).map((row) => ({ value: row.id, label: row.name }));
}
