import { fr } from "@/i18n/fr";
import { formatFcfa } from "./format/currency";

type CommissionKind = "none" | "months" | "percent" | "amount";

/** Frais d'agence d'une fiche (PUB-04) : visibles sans clic, jamais de « selon accord » sans valeur. */
export function commissionLabel(kind: CommissionKind, value: number | null): string {
  if (kind === "none" || value === null) return fr.site.property.noAgencyFees;
  if (kind === "months") return fr.site.property.commissionMonths(value);
  if (kind === "percent") return fr.site.property.commissionPercent(value);
  return formatFcfa(value);
}

type FeatureValue = {
  name: string;
  value_type: "bool" | "number" | "text";
  unit: string | null;
  value: boolean | number | string | null;
};

/** « Chambres : 3 », « Surface habitable : 95 m² », « Eau courante » (bool vrai : le nom seul). */
export function featureLabel(feature: FeatureValue): string {
  if (feature.value_type === "bool" || feature.value === null) return feature.name;
  const unit = feature.unit ? ` ${feature.unit}` : "";
  return `${feature.name} : ${feature.value}${unit}`;
}
