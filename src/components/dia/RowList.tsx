"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export type RowListItem = {
  id: string;
  href: string;
  /** Case d'agenda à gauche (jour, mois, heure) : pour une liste de visites. */
  date?: { day: string; month: string; time?: string };
  /** Contenu principal, en général une `MediaCell`. */
  primary: ReactNode;
  /** Seconde information (contact, date) : sous le contenu principal sur mobile. */
  secondary?: ReactNode;
  /** Statut (`StatusPill`), aligné à droite. */
  status?: ReactNode;
};

export type RowListProps = { items: readonly RowListItem[]; label: string };

// La disposition suit la largeur de la liste (colonne étroite ou large), pas celle de l'écran.
const WIDE = "@container rowlist (min-width: 560px)";

const Root = styled("ul")(({ theme }) => ({
  containerType: "inline-size",
  containerName: "rowlist",
  margin: 0,
  padding: 0,
  listStyle: "none",
  "& li + li": { borderTop: `1px solid ${v("line")}` },
  "& a": {
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    gridTemplateAreas: '"date main" "date status"',
    alignItems: "center",
    columnGap: theme.spacing(4),
    rowGap: theme.spacing(2),
    minHeight: 72,
    padding: `${theme.spacing(3)} ${theme.spacing(4)}`,
    color: v("ink"),
    textDecoration: "none",
    transition: `background-color ${v("duration-fast")} ${v("ease-out")}`,
    [WIDE]: {
      gridTemplateColumns: "auto minmax(0, 1.4fr) minmax(0, 1fr) auto",
      gridTemplateAreas: '"date main second status"',
      paddingInline: theme.spacing(5),
    },
  },
  "& a:not(:has(.date))": {
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateAreas: '"main" "status"',
    [WIDE]: {
      gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1fr) auto",
      gridTemplateAreas: '"main second status"',
    },
  },
  "& a:hover": { background: v("surface-200") },
  "& .date": {
    gridArea: "date",
    display: "grid",
    justifyItems: "center",
    alignContent: "center",
    width: 56,
    padding: `${theme.spacing(2)} 0`,
    borderRadius: v("radius-md"),
    background: v("brand-tint"),
    color: v("brand"),
    fontVariantNumeric: "tabular-nums",
  },
  "& .date .day": { ...theme.typography.titleLg, lineHeight: 1 },
  "& .date .month": { ...theme.typography.caption, textTransform: "uppercase" },
  "& .date .time": { ...theme.typography.caption, color: v("ink-muted") },
  "& .main": { gridArea: "main", minWidth: 0 },
  "& .second": {
    gridArea: "second",
    display: "none",
    minWidth: 0,
    [WIDE]: { display: "block" },
  },
  "& .status": {
    gridArea: "status",
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(3),
    flexWrap: "wrap",
    [WIDE]: { justifyContent: "flex-end" },
  },
  "& .status .link": { ...theme.typography.label, color: v("brand") },
  "& .status .second-inline": {
    ...theme.typography.bodySm,
    color: v("ink-muted"),
    [WIDE]: { display: "none" },
  },
}));

/** Liste de lignes cliquables (demandes, visites) : vignette, information, statut. */
export function RowList({ items, label }: RowListProps) {
  return (
    <Root aria-label={label}>
      {items.map((item) => (
        <li key={item.id}>
          <a href={item.href}>
            {item.date && (
              <span className="date">
                <span className="day">{item.date.day}</span>
                <span className="month">{item.date.month}</span>
                {item.date.time && <span className="time">{item.date.time}</span>}
              </span>
            )}
            <span className="main">{item.primary}</span>
            {item.secondary && <span className="second">{item.secondary}</span>}
            <span className="status">
              {item.secondary && <span className="second-inline">{item.secondary}</span>}
              {item.status}
            </span>
          </a>
        </li>
      ))}
    </Root>
  );
}
