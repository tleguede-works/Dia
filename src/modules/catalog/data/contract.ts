import type { Ctx } from "@/modules/platform";
import type {
  FeatureItem,
  NeighborhoodItem,
  PropertyCounts,
  PropertyDetailView,
  PropertyFilters,
  PropertyListItem,
  TypeItem,
} from "../types";

export type CatalogData = {
  listProperties(
    ctx: Ctx,
    filters: PropertyFilters,
  ): Promise<{ items: PropertyListItem[]; total: number; pageSize: number }>;
  getProperty(ctx: Ctx, id: string): Promise<PropertyDetailView | null>;
  /** Biens publiés ou réservés à reconfirmer (périmés), selon la portée de `property.confirm`. */
  listPropertiesToConfirm(ctx: Ctx): Promise<PropertyListItem[]>;
  getCounts(ctx: Ctx): Promise<PropertyCounts>;
  listTypes(ctx: Ctx): Promise<TypeItem[]>;
  listFeatures(ctx: Ctx): Promise<FeatureItem[]>;
  listNeighborhoods(ctx: Ctx): Promise<NeighborhoodItem[]>;
};
