"use client";

import { styled } from "@mui/material/styles";
import { DeadlineTag } from "@/components/dia/DeadlineTag";
import { PropertyCard } from "@/components/dia/PropertyCard";
import { StatusPill } from "@/components/dia/StatusPill";
import { fr } from "@/i18n/fr";
import type { Tone } from "@/i18n/labels";
import { daysSince, STALE_AFTER_DAYS } from "@/lib/freshness";
import type { PropertyListItem } from "@/modules/catalog";
import { v } from "@/theme/vars";

export type PropertyListProps = {
  items: readonly PropertyListItem[];
  base: string;
  /** Affiche le délai restant avant masquage (B-15). */
  showDeadline?: boolean;
  /** B-15 : la carte mène directement au formulaire de confirmation (B-16). */
  confirmLinks?: boolean;
};

const Grid = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  gridTemplateColumns: "1fr",
  [theme.breakpoints.up("sm")]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: theme.spacing(6),
  },
}));
const Meta = styled("div")(({ theme }) => ({
  ...theme.typography.caption,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: theme.spacing(2),
  color: v("ink-muted"),
}));
const Reference = styled("span")({ fontVariantNumeric: "tabular-nums" });
const Flag = styled("span")(({ theme }) => ({
  ...theme.typography.caption,
  color: v("attention"),
}));

/** Toute liste de biens est faite de PropertyCard avec photo (ui-components.md §Screens). */
export function PropertyList({
  items,
  base,
  showDeadline = false,
  confirmLinks = false,
}: PropertyListProps) {
  return (
    <Grid>
      {items.map((item) => {
        const status = (fr.labels.property as Record<string, { label: string; tone: Tone }>)[
          item.status
        ];
        const remaining = showDeadline
          ? STALE_AFTER_DAYS - (daysSince(item.confirmedAt) ?? STALE_AFTER_DAYS)
          : null;
        return (
          <PropertyCard
            key={item.id}
            title={item.title}
            district={item.neighborhoodName}
            price={item.price}
            per={item.period === "month" || item.period === "year" ? item.period : undefined}
            tag={item.isFeatured ? fr.bo.properties.list.featured : undefined}
            photo={item.photo ?? undefined}
            photoAlt={fr.site.property.altPhoto(
              item.typeName || fr.common.notProvided,
              item.neighborhoodName,
              1,
            )}
            href={confirmLinks ? `${base}/biens/${item.id}/confirmer` : `${base}/biens/${item.id}`}
            meta={
              <Meta>
                <Reference>{item.reference}</Reference>
                {status && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
                {item.isStale && <Flag>{fr.bo.properties.list.stale}</Flag>}
                {item.isHidden && <Flag>{fr.bo.properties.list.hidden}</Flag>}
                {remaining !== null && <DeadlineTag days={remaining} />}
              </Meta>
            }
          />
        );
      })}
    </Grid>
  );
}
