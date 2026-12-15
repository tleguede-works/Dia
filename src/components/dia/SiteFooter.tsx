"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";

export type FooterLink = { label: string; href: string };

export type SiteFooterProps = {
  brand: string;
  about?: string;
  /** Liens légaux de l'agence (mentions, conditions, confidentialité, cookies) : toujours présents. */
  links: readonly FooterLink[];
  /** Raccourcis de navigation du site (louer, acheter, terrains, contact). */
  nav?: readonly FooterLink[];
  /** Coordonnées de l'agence. */
  contact?: ReactNode;
  /** Action de contact directe sous le nom de l'agence (WhatsApp, appel). */
  action?: ReactNode;
};

const FOOTER_MAX_WIDTH_PX = 1200;

const Root = styled("footer")(({ theme }) => ({
  background: v("surface-200"),
  color: v("ink"),
  borderTop: `1px solid ${v("line")}`,
  padding: `${theme.spacing(12)} 0 ${theme.spacing(8)}`,
  "& .inner": {
    width: "100%",
    maxWidth: FOOTER_MAX_WIDTH_PX,
    margin: "0 auto",
    padding: `0 ${theme.spacing(5)}`,
    [theme.breakpoints.up("sm")]: { paddingInline: theme.spacing(6) },
  },
  // Mobile et tablette : identité et coordonnées pleine largeur, les deux listes de liens côte à côte.
  "& .top": {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: `${theme.spacing(10)} ${theme.spacing(6)}`,
    [theme.breakpoints.up("md")]: {
      gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 0.8fr) minmax(0, 1.4fr) minmax(0, 0.9fr)",
      columnGap: theme.spacing(10),
    },
  },
  "& .identity, & .reach": {
    gridColumn: "1 / -1",
    [theme.breakpoints.up("md")]: { gridColumn: "auto" },
  },
  "& .reach": { order: 1, [theme.breakpoints.up("md")]: { order: 0 } },
  "& .identity": { display: "grid", gap: theme.spacing(3), alignContent: "start" },
  "& .brand": { ...theme.typography.displayMd, margin: 0 },
  "& .about": {
    ...theme.typography.body,
    margin: 0,
    color: v("ink-muted"),
    maxWidth: "36ch",
  },
  "& .action": { marginTop: theme.spacing(2) },
  "& h2": {
    ...theme.typography.titleSm,
    margin: `0 0 ${theme.spacing(2)}`,
  },
  "& ul": { display: "grid", margin: 0, padding: 0, listStyle: "none" },
  "& li a": {
    ...theme.typography.body,
    display: "inline-flex",
    alignItems: "center",
    minHeight: 44,
    color: v("ink-muted"),
    textDecoration: "none",
    transition: `color ${v("duration-fast")} ${v("ease-out")}`,
    "&:hover": { color: v("ink"), textDecoration: "underline" },
  },
  "& .bottom": {
    ...theme.typography.caption,
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: theme.spacing(2),
    marginTop: theme.spacing(12),
    paddingTop: theme.spacing(5),
    borderTop: `1px solid ${v("line")}`,
    color: v("ink-muted"),
  },
}));

type LinkColumnProps = { title: string; links: readonly FooterLink[] };

function LinkColumn({ title, links }: LinkColumnProps) {
  return (
    <nav aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Pied du site public : identité de l'agence, navigation, coordonnées, liens légaux, mention DIA. */
export function SiteFooter({ brand, about, links, nav, contact, action }: SiteFooterProps) {
  return (
    <Root>
      <div className="inner">
        <div className="top">
          <div className="identity">
            <p className="brand">{brand}</p>
            {about && <p className="about">{about}</p>}
            {action && <div className="action">{action}</div>}
          </div>
          {nav && nav.length > 0 && <LinkColumn title={fr.site.footer.explore} links={nav} />}
          {contact && (
            <div className="reach">
              <h2>{fr.site.footer.reach}</h2>
              {contact}
            </div>
          )}
          <LinkColumn title={fr.site.footer.info} links={links} />
        </div>
        <div className="bottom">
          <span>{fr.site.footer.copyright(brand)}</span>
          <span>{fr.footer.poweredBy}</span>
        </div>
      </div>
    </Root>
  );
}
