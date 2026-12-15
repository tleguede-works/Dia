import { PropertyCard } from "@/components/dia/PropertyCard";
import { fr } from "@/i18n/fr";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { siteRoutes } from "@/lib/routes";
import type { PropertyCard as PropertyCardData } from "@/server/public";
import { CardGrid, SpotlightGrid } from "./layout";

export type PropertyGridProps = {
  items: readonly PropertyCardData[];
  /** Un bien seul mis en avant : carte horizontale plus lisible qu'une colonne vide. */
  spotlight?: boolean;
};

/** Étiquette d'une carte : l'état prime sur la mise en avant ; la couleur n'est jamais seule (mot). */
export function cardTag(item: PropertyCardData): string | undefined {
  if (item.status === PROPERTY_STATUS.reserved) return fr.site.property.reserved;
  if (item.is_stale) return fr.site.property.stale;
  return item.is_featured ? fr.site.property.featuredTag : undefined;
}

export function PropertyGrid({ items, spotlight = false }: PropertyGridProps) {
  const Grid = spotlight && items.length === 1 ? SpotlightGrid : CardGrid;
  return (
    <Grid>
      {items.map((item) => (
        <PropertyCard
          key={item.id}
          layout={spotlight && items.length === 1 ? "list" : "grid"}
          href={siteRoutes.property(item.reference, item.slug)}
          photo={item.cover?.variants.list}
          photoAlt={fr.site.property.altPhoto(
            item.type?.name ?? "Bien",
            item.neighborhood?.name ?? "",
            1,
          )}
          title={item.title}
          district={item.neighborhood?.name ?? ""}
          city={item.city?.name}
          price={item.price ?? 0}
          per={
            item.transaction === "rent" && item.period !== "once"
              ? (item.period ?? undefined)
              : undefined
          }
          beds={item.beds ?? undefined}
          baths={item.baths ?? undefined}
          area={item.area ?? undefined}
          tag={cardTag(item)}
        />
      ))}
    </Grid>
  );
}
