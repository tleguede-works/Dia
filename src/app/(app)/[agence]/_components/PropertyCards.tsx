import { PropertyCard } from "@/components/dia/PropertyCard";
import { fr } from "@/i18n/fr";
import type { PropertyListItem } from "@/modules/catalog";
import { CardGrid } from "./layout";

export type PropertyCardsProps = { items: readonly PropertyListItem[]; base: string };

/** Liste de biens du back-office : des cartes avec photo, jamais un tableau (ui-components.md §Screens). */
export function PropertyCards({ items, base }: PropertyCardsProps) {
  return (
    <CardGrid>
      {items.map((p) => (
        <PropertyCard
          key={p.id}
          href={`${base}/biens/${p.id}`}
          photo={p.photo ?? undefined}
          photoAlt={`${p.typeName} à ${p.neighborhoodName}`}
          title={p.title || fr.bo.common.emptyValue}
          district={p.neighborhoodName}
          price={p.price ?? 0}
          per={
            p.transaction === "rent" && p.period !== "once" ? (p.period ?? undefined) : undefined
          }
          tag={fr.labels.property[p.status].label}
        />
      ))}
    </CardGrid>
  );
}
