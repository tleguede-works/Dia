"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon, type IconName } from "./Icon";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon?: IconName;
  /** Nombre en attente d'action (badge latérite). */
  badge?: number;
};

export type NavListProps = {
  items: readonly NavItem[];
  active?: string;
  label: string;
  orientation?: "vertical" | "horizontal";
};

const Root = styled("nav")(({ theme }) => ({
  "& ul": {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(1),
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  "&[data-orientation='horizontal'] ul": { flexDirection: "row", alignItems: "center" },
  "& a": {
    ...theme.typography.label,
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(3),
    minHeight: TOUCH_TARGET_PX,
    padding: `0 ${theme.spacing(4)}`,
    borderRadius: v("radius-pill"),
    color: v("ink-muted"),
    textDecoration: "none",
  },
  "& a:hover": { background: v("surface-200") },
  // L'entrée active combine fond, couleur et graisse : jamais la couleur seule.
  "& a[aria-current='page']": { background: v("brand-tint"), color: v("brand"), fontWeight: 700 },
  "& .badge": {
    ...theme.typography.caption,
    marginLeft: "auto",
    minWidth: 22,
    padding: `0 ${theme.spacing(2)}`,
    borderRadius: v("radius-pill"),
    background: v("terre"),
    color: v("on-terre"),
    textAlign: "center",
    fontWeight: 700,
  },
}));

/** Un lien de navigation : l'entrée active porte `aria-current`, le badge compte ce qui attend une action. */
export function NavLink({
  item,
  active,
  iconSize,
}: {
  item: NavItem;
  active?: string;
  iconSize: number;
}) {
  return (
    <li>
      <a href={item.href} aria-current={item.id === active ? "page" : undefined}>
        {item.icon && <Icon name={item.icon} size={iconSize} />}
        {item.label}
        {item.badge ? <span className="badge">{item.badge}</span> : null}
      </a>
    </li>
  );
}

/** Liste de liens de navigation : base de la barre latérale, des réglages et du menu du site. */
export function NavList({ items, active, label, orientation = "vertical" }: NavListProps) {
  return (
    <Root aria-label={label} data-orientation={orientation}>
      <ul>
        {items.map((item) => (
          <NavLink key={item.id} item={item} active={active} iconSize={20} />
        ))}
      </ul>
    </Root>
  );
}
