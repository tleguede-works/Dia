"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Icon, type IconName } from "./Icon";

export type PanelProps = {
  title: string;
  /** Identifiant du titre : la section est nommée par lui (`aria-labelledby`). */
  id: string;
  icon?: IconName;
  /** Lien discret en tête (« Tout voir »). */
  action?: { label: string; href: string };
  /** Contenu collé aux bords (liste, tableau) plutôt que dans la marge intérieure. */
  flush?: boolean;
  children: ReactNode;
};

const ICON_PX = 18;
const ACTION_ICON_PX = 16;

const Root = styled("section")(({ theme }) => ({
  minWidth: 0,
  borderRadius: v("radius-lg"),
  border: `1px solid ${v("line")}`,
  background: v("surface-raised"),
  boxShadow: v("shadow-1"),
  "& > header": {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(3),
    minHeight: 56,
    padding: `${theme.spacing(3)} ${theme.spacing(4)}`,
    borderBottom: `1px solid ${v("line")}`,
    [theme.breakpoints.up("sm")]: { paddingInline: theme.spacing(5) },
  },
  "& > header h2": { ...theme.typography.titleMd, margin: 0, flex: 1, minWidth: 0 },
  "& > header .icon": {
    display: "grid",
    placeItems: "center",
    flex: "none",
    width: 32,
    height: 32,
    borderRadius: v("radius-md"),
    background: v("surface-200"),
    color: v("ink-muted"),
  },
  "& > header a": {
    ...theme.typography.label,
    display: "inline-flex",
    alignItems: "center",
    gap: theme.spacing(1),
    minHeight: 44,
    color: v("brand"),
    textDecoration: "none",
  },
  "& > header a:hover": { textDecoration: "underline" },
  "& > .body": {
    display: "grid",
    gap: theme.spacing(4),
    minWidth: 0,
    padding: theme.spacing(4),
    [theme.breakpoints.up("sm")]: { padding: theme.spacing(5) },
  },
  "& > .body p": { margin: 0, maxWidth: "70ch" },
  "&[data-flush='true'] > .body": { padding: 0, gap: 0 },
}));

/** Bloc titré d'un écran du back-office : un panneau, un titre, un contenu. */
export function Panel({ title, id, icon, action, flush = false, children }: PanelProps) {
  return (
    <Root aria-labelledby={id} data-flush={flush}>
      <header>
        {icon && (
          <span className="icon">
            <Icon name={icon} size={ICON_PX} />
          </span>
        )}
        <h2 id={id}>{title}</h2>
        {action && (
          <a href={action.href}>
            {action.label}
            <Icon name="arrow-right" size={ACTION_ICON_PX} />
          </a>
        )}
      </header>
      <div className="body">{children}</div>
    </Root>
  );
}
