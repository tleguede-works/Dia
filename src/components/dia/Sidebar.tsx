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
  footer?: ReactNode;
};

const Root = styled("aside")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(6),
  padding: theme.spacing(4),
  background: v("surface-raised"),
  borderRight: `1px solid ${v("line")}`,
  height: "100%",
}));

const Footer = styled("div")({ marginTop: "auto" });

/** Navigation principale du back-office ; sous 1024 px la mise en page l'ouvre dans une `Sheet`. */
export function Sidebar({ items, active, footer }: SidebarProps) {
  return (
    <Root>
      <NavList items={items.slice(0, SIDEBAR_MAX_ITEMS)} active={active} label={fr.nav.main} />
      {footer && <Footer>{footer}</Footer>}
    </Root>
  );
}
