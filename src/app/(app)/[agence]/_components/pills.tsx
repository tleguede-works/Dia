import { StatusPill } from "@/components/dia/StatusPill";
import { fr } from "@/i18n/fr";

type Group = "property" | "inquiry" | "visit" | "stage";

/** Pastille d'un statut : mot et icône, la teinte n'est qu'un renfort. */
export function Pill({ group, value }: { group: Group; value: string }) {
  const entry = (
    fr.labels[group] as Record<
      string,
      { label: string; tone: "neutral" | "info" | "attention" | "positive" | "negative" }
    >
  )[value];
  return <StatusPill tone={entry?.tone}>{entry?.label ?? value}</StatusPill>;
}
