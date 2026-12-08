import { StatusPill } from "@/components/dia/StatusPill";
import { fr } from "@/i18n/fr";

/** État actif/inactif d'un élément du catalogue, en mot et icône. */
export type ActivePillProps = { active: boolean };

export function ActivePill({ active }: ActivePillProps) {
  return (
    <StatusPill tone={active ? "positive" : "neutral"}>
      {active ? fr.bo.catalog.list.active : fr.bo.catalog.list.inactive}
    </StatusPill>
  );
}
