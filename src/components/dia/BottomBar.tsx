"use client";

import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { NavLink, type NavItem } from "./NavList";

export const BOTTOM_BAR_MIN_ITEMS = 3;
export const BOTTOM_BAR_MAX_ITEMS = 5;

export type BottomBarProps = { items: readonly NavItem[]; active?: string };

const Root = styled("nav")(({ theme }) => ({
  position: "fixed",
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: v("z-nav"),
  background: v("surface-glass"),
  backdropFilter: `blur(${v("blur-glass")})`,
  borderTop: `1px solid ${v("line")}`,
  // Zone sûre de l'écran (iPhone, barre de gestes).
  paddingBottom: "env(safe-area-inset-bottom)",
  "@supports not (backdrop-filter: blur(1px))": { background: v("surface-100") },
  "& ul": { display: "flex", margin: 0, padding: 0, listStyle: "none" },
  "& li": { flex: 1 },
  "& a": {
    ...theme.typography.caption,
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing(1),
    minHeight: TOUCH_TARGET_PX + 12,
    color: v("ink-muted"),
    textDecoration: "none",
  },
  // L'onglet actif combine couleur, libellé en gras et barre latérite : pas la couleur seule.
  "& a[aria-current='page']": { color: v("brand"), fontWeight: 700 },
  "& a[aria-current='page']::before": {
    content: '""',
    position: "absolute",
    top: 0,
    width: 24,
    height: 3,
    borderRadius: v("radius-pill"),
    background: v("terre"),
  },
  "& .badge": {
    position: "absolute",
    top: theme.spacing(1.5),
    marginLeft: theme.spacing(5),
    minWidth: 18,
    padding: `0 ${theme.spacing(1)}`,
    borderRadius: v("radius-pill"),
    background: v("terre"),
    color: v("on-terre"),
    fontWeight: 700,
  },
}));

/** Navigation basse du back-office sous 1024 px : 3 à 5 destinations à portée du pouce. */
export function BottomBar({ items, active }: BottomBarProps) {
  return (
    <Root aria-label={fr.nav.main}>
      <ul>
        {items.slice(0, BOTTOM_BAR_MAX_ITEMS).map((item) => (
          <NavLink key={item.id} item={item} active={active} iconSize={22} />
        ))}
      </ul>
    </Root>
  );
}
