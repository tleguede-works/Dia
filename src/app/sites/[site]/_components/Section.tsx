"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { styled } from "@mui/material/styles";
import { Icon } from "@/components/dia/Icon";
import { v } from "@/theme/vars";

const SectionRoot = styled("section")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(5),
  "& + &, div + &": { marginTop: theme.spacing(6) },
  "& .head": {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: theme.spacing(4),
  },
  "& h2": { ...theme.typography.displayMd, margin: 0 },
  "& .more": {
    ...theme.typography.label,
    display: "inline-flex",
    alignItems: "center",
    gap: theme.spacing(1.5),
    minHeight: 44,
    flexShrink: 0,
    color: v("ink"),
    textDecoration: "underline",
    textUnderlineOffset: "0.2em",
  },
}));

const MORE_ICON_PX = 16;

export type SectionProps = {
  title: string;
  children: ReactNode;
  id?: string;
  /** Lien « Tout voir » vers la recherche filtrée de la rubrique. */
  more?: { label: string; href: string };
};

export function Section({ title, children, id, more }: SectionProps) {
  return (
    <SectionRoot aria-labelledby={id}>
      <div className="head">
        <h2 id={id}>{title}</h2>
        {more && (
          <Link className="more" href={more.href}>
            {more.label}
            <Icon name="arrow-right" size={MORE_ICON_PX} />
          </Link>
        )}
      </div>
      {children}
    </SectionRoot>
  );
}

/** Plusieurs rubriques d'un seul bien côte à côte dès la tablette, comme une grille de cartes. */
export const SectionRow = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(12),
  marginTop: theme.spacing(6),
  [theme.breakpoints.up("sm")]: {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    columnGap: theme.spacing(5),
  },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    columnGap: theme.spacing(6),
  },
  // Double classe : l'espacement entre rubriques empilées ne s'applique pas dans une ligne.
  "&& > section": { marginTop: 0 },
}));
