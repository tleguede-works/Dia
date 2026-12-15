"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { formatPrice, type PricePeriod } from "@/lib/format/currency";
import { v } from "@/theme/vars";
import { Icon, type IconName } from "./Icon";
import { Motif } from "./Motif";

export type PropertyCardProps = {
  /** Variante `list` de la photo ; sans photo, le motif de marque la remplace. */
  photo?: string;
  /** Texte alternatif utile : type de bien et quartier, jamais « image ». */
  photoAlt?: string;
  title: string;
  district: string;
  city?: string;
  /** Un bien en brouillon peut n'avoir aucun prix : le texte « Prix à définir » le dit. */
  price: number | null;
  /** « / mois » ou « / an » pour une location ; absent pour une vente. */
  per?: Extract<PricePeriod, "month" | "year">;
  beds?: number;
  baths?: number;
  area?: number;
  tag?: string;
  /** Référence, statut, échéance : une ligne d'information au-dessus du prix (back-office). */
  meta?: ReactNode;
  /** `feature` : un bien mis en avant seul, grande photo (variante `detail`) et texte à côté. */
  layout?: "grid" | "list" | "feature";
  /** Destination de la fiche : la carte est un seul lien, atteignable au clavier. */
  href: string;
};

// 4:3 pour toutes les photos de liste (performance.md §Images and Fonts) : aucun saut de mise en page.
const PHOTO_RATIO = "4 / 3";
const LIST_PHOTO_WIDTH_PX = 480;

const Root = styled(Link)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  borderRadius: v("radius-lg"),
  background: v("surface-raised"),
  color: v("ink"),
  boxShadow: v("shadow-1"),
  textDecoration: "none",
  transition: `box-shadow ${v("duration-base")} ${v("ease-out")}`,
  "&:hover": { boxShadow: v("shadow-2") },
  "&[data-layout='list']": {
    flexDirection: "row",
    [theme.breakpoints.down("sm")]: { flexDirection: "column" },
  },
  "&[data-layout='feature']": {
    borderRadius: v("radius-xl"),
    [theme.breakpoints.up("md")]: { flexDirection: "row", alignItems: "stretch" },
  },
}));

const PhotoBox = styled("div")(({ theme }) => ({
  position: "relative",
  aspectRatio: PHOTO_RATIO,
  background: v("surface-200"),
  flex: "none",
  "& img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  "[data-layout='list'] &": {
    width: `min(${LIST_PHOTO_WIDTH_PX / 2}px, 40%)`,
    [theme.breakpoints.down("sm")]: { width: "100%" },
  },
  "[data-layout='feature'] &": { [theme.breakpoints.up("md")]: { width: "58%" } },
}));

const Tag = styled("span")(({ theme }) => ({
  ...theme.typography.caption,
  position: "absolute",
  top: theme.spacing(3),
  left: theme.spacing(3),
  padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
  borderRadius: v("radius-pill"),
  background: v("ochre"),
  color: v("on-ochre"),
  fontWeight: 700,
}));

const Body = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1),
  padding: theme.spacing(4),
  minWidth: 0,
  "[data-layout='feature'] &": {
    gap: theme.spacing(2),
    padding: theme.spacing(6),
    [theme.breakpoints.up("md")]: { justifyContent: "center", padding: theme.spacing(10) },
    // Titre puis quartier, puis le prix : le bien se présente avant son prix.
    "& h3": { ...theme.typography.displayMd, order: -2 },
    "& .place": { ...theme.typography.body, order: -1, marginBottom: theme.spacing(3) },
    "& ul": { marginTop: theme.spacing(4) },
  },
}));

const Meta = styled("div")(({ theme }) => ({
  ...theme.typography.caption,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: theme.spacing(2),
  marginBottom: theme.spacing(1),
  color: v("ink-muted"),
}));
const Price = styled("p")(({ theme }) => ({ ...theme.typography.priceLg, margin: 0 }));
const Title = styled("h3")(({ theme }) => ({ ...theme.typography.titleSm, margin: 0 }));
const Place = styled("p")(({ theme }) => ({
  ...theme.typography.bodySm,
  margin: 0,
  color: v("ink-muted"),
}));

const Facts = styled("ul")(({ theme }) => ({
  ...theme.typography.bodySm,
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(4),
  margin: `${theme.spacing(2)} 0 0`,
  padding: 0,
  listStyle: "none",
  color: v("ink-muted"),
  "& li": { display: "inline-flex", alignItems: "center", gap: theme.spacing(1.5) },
}));

export function PropertyCard({
  photo,
  photoAlt,
  title,
  district,
  city,
  price,
  per,
  beds,
  baths,
  area,
  tag,
  meta,
  layout = "grid",
  href,
}: PropertyCardProps) {
  const facts: { icon: IconName; text: string }[] = [];
  if (beds !== undefined) facts.push({ icon: "bed", text: fr.property.beds(beds) });
  if (baths !== undefined) facts.push({ icon: "bath", text: fr.property.baths(baths) });
  if (area !== undefined) facts.push({ icon: "area", text: `${area} ${fr.property.areaUnit}` });
  return (
    <Root href={href} data-layout={layout}>
      <PhotoBox>
        {photo ? (
          <Image
            src={photo}
            alt={photoAlt ?? `${title}, ${district}`}
            width={LIST_PHOTO_WIDTH_PX}
            height={(LIST_PHOTO_WIDTH_PX * 3) / 4}
            loading="lazy"
            unoptimized
          />
        ) : (
          <Motif />
        )}
        {tag && <Tag>{tag}</Tag>}
      </PhotoBox>
      <Body>
        {meta && <Meta>{meta}</Meta>}
        <Price>
          {price === null ? fr.property.priceMissing : formatPrice(price, per ?? "once")}
        </Price>
        <Title>{title}</Title>
        <Place className="place">{city ? `${district}, ${city}` : district}</Place>
        {facts.length > 0 && (
          <Facts>
            {facts.map((fact) => (
              <li key={fact.icon}>
                <Icon name={fact.icon} size={16} />
                {fact.text}
              </li>
            ))}
          </Facts>
        )}
      </Body>
    </Root>
  );
}
