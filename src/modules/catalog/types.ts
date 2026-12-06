import type { Tables } from "@/lib/supabase/types";

type Status = Tables<"property">["status"];

export type PropertyListItem = {
  id: string;
  reference: string;
  title: string;
  status: Status;
  transaction: "rent" | "sale" | null;
  price: number | null;
  period: "month" | "year" | "once" | null;
  typeName: string;
  neighborhoodName: string;
  agentName: string | null;
  agentId: string | null;
  photo: string | null;
  isFeatured: boolean;
  isStale: boolean;
  isHidden: boolean;
  confirmedAt: string | null;
  publishedAt: string | null;
};

export type PropertyDetailView = PropertyListItem & {
  description: string | null;
  advanceMonths: number | null;
  depositMonths: number | null;
  landmark: string | null;
  featuredUntil: string | null;
  photoCount: number;
  /** Adresse exacte : absente sans `property.exact_address` (TRA-03). */
  exactAddress: { address: string; accessNotes: string | null } | null;
  features: { name: string; value: string }[];
  /** Valeurs de départ du formulaire de modification (B-13). */
  formValues: Record<string, string | number | boolean>;
};

export type PropertyFilters = { status?: Status; page?: number };

export type TypeItem = {
  id: string;
  name: string;
  icon: string;
  isActive: boolean;
  position: number;
  propertyCount: number;
};
export type FeatureItem = {
  id: string;
  name: string;
  icon: string;
  valueType: "bool" | "number" | "text";
  unit: string | null;
  category: "interior" | "exterior" | "security" | "documents";
  isFilterable: boolean;
  isActive: boolean;
};
export type NeighborhoodItem = {
  id: string;
  name: string;
  isActive: boolean;
  propertyCount: number;
};

export type PropertyCounts = {
  total: number;
  byStatus: Partial<Record<Status, number>>;
  toConfirm: number;
  featured: number;
  maxFeatured: number;
};
