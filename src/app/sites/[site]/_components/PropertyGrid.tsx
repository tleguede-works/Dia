import { PropertyCard } from "@/components/dia/PropertyCard";
import { fr } from "@/i18n/fr";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { siteRoutes } from "@/lib/routes";
import type { PropertyCard as PropertyCardData } from "@/server/public";
import { CardGrid, SpotlightGrid } from "./layout";

export type PropertyGridProps = {
  items: readonly PropertyCardData[];
  /** Un bien seul mis en avant : grande carte pleine largeur plutôt qu'une colonne vide. */
  spotlight?: boolean;
  /** Rubrique d'un seul bien placée dans une ligne de rubriques : la carte occupe toute sa colonne. */
  single?: boolean;
};

/** Étiquette d'une carte : l'état prime sur la mise en avant ; la couleur n'est jamais seule (mot). */
export function cardTag(item: PropertyCardData): string | undefined {
  if (item.status === PROPERTY_STATUS.reserved) return fr.site.property.reserved;
  if (item.is_stale) return fr.site.property.stale;
  return item.is_featured ? fr.site.property.featuredTag : undefined;
}

export function PropertyGrid({ items, spotlight = false, single = false }: PropertyGridProps) {
  const feature = spotlight && items.length === 1;
  const Grid = feature || single ? SpotlightGrid : CardGrid;
  return (
    <Grid>
      {items.map((item) => (
        <PropertyCard
          key={item.id}
          layout={feature ? "feature" : "grid"}
          href={siteRoutes.property(item.reference, item.slug)}
          photo={feature ? item.cover?.variants.detail : item.cover?.variants.list}
          photoAlt={fr.site.property.altPhoto(
            item.type?.name ?? fr.site.property.genericType,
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
