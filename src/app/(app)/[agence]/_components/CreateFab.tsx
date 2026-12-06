"use client";

import Link from "next/link";
import { styled } from "@mui/material/styles";
import { Icon } from "@/components/dia/Icon";
import { v } from "@/theme/vars";

export type CreateFabProps = { href: string; label: string };

const Root = styled(Link)(({ theme }) => ({
  position: "fixed",
  right: theme.spacing(5),
  // Au-dessus de la barre basse, sous le pouce (ui-components.md §Screens).
  bottom: `calc(${theme.spacing(24)} + env(safe-area-inset-bottom))`,
  zIndex: v("z-nav"),
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(2),
  minHeight: 56,
  padding: theme.spacing(0, 5),
  borderRadius: v("radius-pill"),
  background: v("brand"),
  color: v("on-brand"),
  boxShadow: v("shadow-3"),
  textDecoration: "none",
  ...theme.typography.label,
  [theme.breakpoints.up("md")]: { display: "none" },
}));

/** Action de création toujours visible sur mobile, sous le pouce ; sur ordinateur elle est dans l'en-tête. */
export function CreateFab({ href, label }: CreateFabProps) {
  return (
    <Root href={href}>
      <Icon name="plus" size={20} />
      {label}
    </Root>
  );
}
