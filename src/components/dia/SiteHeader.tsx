"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { IconButton } from "./IconButton";
import { NavList, type NavItem } from "./NavList";
import { Sheet } from "./Sheet";

export type SiteHeaderProps = {
  /** Logo de l'agence (image avec texte alternatif) ou son nom ; DIA ne figure que dans le pied de page. */
  brand: ReactNode;
  items?: readonly NavItem[];
  active?: string;
  /** Un seul appel à l'action (recherche, contact). */
  action?: ReactNode;
};

// Sous 720 px la navigation se range derrière le bouton menu (design/components/SiteHeader).
const COLLAPSE_QUERY = "@media (max-width: 719.95px)";

const HEADER_MAX_WIDTH_PX = 1200;

const Root = styled("header")(({ theme }) => ({
  position: "sticky",
  top: 0,
  zIndex: v("z-nav"),
  background: v("surface-glass"),
  backdropFilter: `blur(${v("blur-glass")})`,
  borderBottom: `1px solid ${v("line")}`,
  "@supports not (backdrop-filter: blur(1px))": { background: v("surface-100") },
  "& .inner": {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(4),
    width: "100%",
    maxWidth: HEADER_MAX_WIDTH_PX,
    minHeight: 64,
    margin: "0 auto",
    padding: `0 ${theme.spacing(5)}`,
    [theme.breakpoints.up("sm")]: { paddingInline: theme.spacing(6) },
  },
  "& .brand": {
    ...theme.typography.titleMd,
    display: "inline-flex",
    alignItems: "center",
    minHeight: 44,
    color: v("ink"),
    textDecoration: "none",
  },
  "& .spacer": { flex: 1 },
  "& .desktop": { [COLLAPSE_QUERY]: { display: "none" } },
  "& .mobile": { display: "none", [COLLAPSE_QUERY]: { display: "block" } },
}));

export function SiteHeader({ brand, items = [], active, action }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  return (
    <Root>
      <div className="inner">
        <Link className="brand" href="/">
          {brand}
        </Link>
        <div className="spacer" />
        {items.length > 0 && (
          <div className="desktop">
            <NavList items={items} active={active} label={fr.nav.site} orientation="horizontal" />
          </div>
        )}
        {action}
        {items.length > 0 && (
          <div className="mobile">
            <IconButton
              icon="menu"
              label={fr.nav.openMenu}
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            />
            <Sheet
              open={open}
              variant="drawer"
              title={fr.nav.siteMenuTitle}
              onClose={() => setOpen(false)}
            >
              <NavList items={items} active={active} label={fr.nav.site} />
            </Sheet>
          </div>
        )}
      </div>
    </Root>
  );
}
