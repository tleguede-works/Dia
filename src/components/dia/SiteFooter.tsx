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

const Root = styled("footer")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  padding: `${theme.spacing(10)} ${theme.spacing(5)}`,
  background: v("surface-200"),
  color: v("ink"),
  "& .brand": { ...theme.typography.titleMd },
  "& .about": {
    ...theme.typography.body,
    margin: `${theme.spacing(2)} 0 0`,
    color: v("ink-muted"),
    maxWidth: "48ch",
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
  "& .powered": { ...theme.typography.caption, color: v("ink-muted") },
}));

export function SiteFooter({ brand, about, links, contact }: SiteFooterProps) {
  return (
    <Root>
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
    </Root>
  );
}
