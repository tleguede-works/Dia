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
  contact?: ReactNode;
};

const FOOTER_MAX_WIDTH_PX = 1200;

const Root = styled("footer")(({ theme }) => ({
  background: v("surface-200"),
  color: v("ink"),
  padding: `${theme.spacing(10)} 0`,
  "& .inner": {
    display: "grid",
    gap: theme.spacing(6),
    width: "100%",
    maxWidth: FOOTER_MAX_WIDTH_PX,
    margin: "0 auto",
    padding: `0 ${theme.spacing(5)}`,
    [theme.breakpoints.up("sm")]: { paddingInline: theme.spacing(6) },
    [theme.breakpoints.up("md")]: {
      gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr)",
      alignItems: "start",
      columnGap: theme.spacing(10),
    },
  },
  "& .brand": { ...theme.typography.titleMd },
  "& .about": {
    ...theme.typography.body,
    margin: `${theme.spacing(2)} 0 0`,
    color: v("ink-muted"),
    maxWidth: "48ch",
  },
  "& address": {
    fontStyle: "normal",
    display: "grid",
    gap: theme.spacing(1),
    justifyItems: "start",
  },
  "& ul": {
    display: "flex",
    flexWrap: "wrap",
    gap: `${theme.spacing(2)} ${theme.spacing(5)}`,
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  "& a": {
    ...theme.typography.bodySm,
    display: "inline-flex",
    alignItems: "center",
    minHeight: 44,
    color: v("ink"),
  },
  "& .powered": {
    ...theme.typography.caption,
    color: v("ink-muted"),
    paddingTop: theme.spacing(4),
    borderTop: `1px solid ${v("line")}`,
    [theme.breakpoints.up("md")]: { gridColumn: "1 / -1" },
  },
}));

export function SiteFooter({ brand, about, links, contact }: SiteFooterProps) {
  return (
    <Root>
      <div className="inner">
        <div>
          <div className="brand">{brand}</div>
          {about && <p className="about">{about}</p>}
        </div>
        {contact}
        <nav aria-label={fr.footer.legal}>
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="powered">{fr.footer.poweredBy}</div>
      </div>
    </Root>
  );
}
