"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { NavList, type NavItem } from "./NavList";

export const SIDEBAR_MAX_ITEMS = 7;

export type SidebarProps = {
  /** Sept destinations au plus (design/components/Sidebar). */
  items: readonly NavItem[];
  active?: string;
  /** Nom de la plateforme en tête de barre (DIA, Fraunces + point latérite). */
  brand?: string;
  footer?: ReactNode;
};

const Root = styled("aside")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(5),
  padding: theme.spacing(4),
  background: v("surface-raised"),
  borderRight: `1px solid ${v("line")}`,
  height: "100%",
}));

const Brand = styled("div")(({ theme }) => ({
  ...theme.typography.displayMd,
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1.5),
  padding: `${theme.spacing(2)} ${theme.spacing(2)} ${theme.spacing(1)}`,
  color: v("ink"),
  "& i": {
    display: "inline-block",
    width: theme.spacing(2),
    height: theme.spacing(2),
    borderRadius: v("radius-pill"),
    background: v("terre"),
    border: `2px solid ${v("ochre")}`,
  },
}));

const Footer = styled("div")({ marginTop: "auto" });

/** Navigation principale du back-office ; sous 1024 px la mise en page l'ouvre dans une `Sheet`. */
export function Sidebar({ items, active, brand, footer }: SidebarProps) {
  return (
    <Root>
      {brand && (
        <Brand>
          {brand}
          <i aria-hidden="true" />
        </Brand>
      )}
      <NavList items={items.slice(0, SIDEBAR_MAX_ITEMS)} active={active} label={fr.nav.main} />
      {footer && <Footer>{footer}</Footer>}
    </Root>
  );
}
