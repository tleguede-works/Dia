import { notWired } from "@/lib/not-wired";
import type { CatalogData } from "./contract";

// Non branchée au MVP-E6 : les mêmes fonctions que `mock.ts`, avec la même signature (E7).
export const supabaseCatalog: CatalogData = {
  listProperties: () => notWired("catalog.listProperties"),
  getProperty: () => notWired("catalog.getProperty"),
  listPropertiesToConfirm: () => notWired("catalog.listPropertiesToConfirm"),
  getCounts: () => notWired("catalog.getCounts"),
  getPropertyPhotos: () => notWired("catalog.getPropertyPhotos"),
  listTypes: () => notWired("catalog.listTypes"),
  listFeatures: () => notWired("catalog.listFeatures"),
  listNeighborhoods: () => notWired("catalog.listNeighborhoods"),
};
