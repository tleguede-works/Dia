"use client";

import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { styled, type CSSObject, type Theme } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { PRESS_SCALE, TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "primary" | "accent" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  /** Désactive le bouton et garde sa largeur ; l'indicateur remplace l'icône (errors-and-loading-states.md). */
  loading?: boolean;
  full?: boolean;
};

// `sm` reste une cible de 44 px : seule la hauteur visuelle diminue (accessibility.md).
const HEIGHTS: Record<ButtonSize, number> = { sm: 36, md: TOUCH_TARGET_PX, lg: 52 };

// Un seul jeu de styles pour le bouton et pour le lien qui a son apparence.
const buttonStyles = (theme: Theme): CSSObject => ({
  ...theme.typography.label,
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: theme.spacing(2),
  minHeight: TOUCH_TARGET_PX,
  padding: `0 ${theme.spacing(5)}`,
  border: "1px solid transparent",
  borderRadius: v("radius-pill"),
  cursor: "pointer",
  textDecoration: "none",
  whiteSpace: "nowrap",
  transition: `background-color ${v("duration-fast")} ${v("ease-out")}, transform ${v("duration-fast")} ${v("ease-out")}`,
  "&:active": { transform: `scale(${PRESS_SCALE})` },
  "&[data-size='sm']": { padding: `0 ${theme.spacing(4)}` },
  "&[data-size='lg']": { padding: `0 ${theme.spacing(7)}` },
  "&[data-full='true']": { width: "100%" },
  "&[data-variant='primary']": {
    background: v("brand"),
    color: v("on-brand"),
    boxShadow: v("shadow-1"),
    "&:hover": { background: v("brand-hover") },
  },
  "&[data-variant='accent']": {
    background: v("terre"),
    color: v("on-terre"),
    boxShadow: v("shadow-1"),
    "&:hover": { filter: "brightness(0.93)" },
  },
  "&[data-variant='secondary']": {
    background: v("surface-raised"),
    color: v("ink"),
    borderColor: v("line-strong"),
    "&:hover": { background: v("surface-200") },
  },
  "&[data-variant='ghost']": {
    background: "transparent",
    color: v("brand"),
    "&:hover": { background: v("brand-tint") },
  },
  "&[data-variant='danger']": { background: v("negative"), color: v("on-negative") },
  "&:disabled, &[aria-disabled='true']": { opacity: 0.45, pointerEvents: "none" },
});

const Root = styled("button")(({ theme }) => buttonStyles(theme));
const LinkRoot = styled("a")(({ theme }) => buttonStyles(theme));

const Spinner = styled("span")({
  width: 16,
  height: 16,
  borderRadius: "50%",
  border: "2px solid currentColor",
  borderTopColor: "transparent",
  animation: "dia-spin 0.8s linear infinite",
  "@keyframes dia-spin": { to: { transform: "rotate(360deg)" } },
});

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  loading = false,
  full = false,
  type = "button",
  disabled,
  children,
  style,
  ...rest
}: ButtonProps) {
  return (
    <Root
      type={type}
      data-variant={variant}
      data-size={size}
      data-full={full}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      style={{ ...style, height: HEIGHTS[size] }}
      {...rest}
    >
      {loading ? <Spinner aria-hidden="true" /> : icon && <Icon name={icon} size={18} />}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={18} />}
    </Root>
  );
}

export type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  Pick<ButtonProps, "variant" | "size" | "icon" | "iconRight" | "full">;

/** Un lien qui a l'apparence d'un bouton (appel, WhatsApp, navigation) : une vraie balise `<a>`. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  full = false,
  children,
  style,
  ...rest
}: ButtonLinkProps) {
  return (
    <LinkRoot
      data-variant={variant}
      data-size={size}
      data-full={full}
      style={{ ...style, height: HEIGHTS[size], display: "inline-flex" }}
      {...rest}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={18} />}
    </LinkRoot>
  );
}
