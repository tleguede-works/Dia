"use client";

import type { ButtonHTMLAttributes } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon } from "./Icon";

export type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
  count?: number;
};

const Root = styled("button")(({ theme }) => ({
  ...theme.typography.label,
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(1.5),
  // 40 px visibles, mais la zone tactile reste de 44 px (min-height) : AGENTS.md, Mobile.
  minHeight: TOUCH_TARGET_PX,
  padding: `0 ${theme.spacing(4)}`,
  borderRadius: v("radius-pill"),
  border: `1px solid ${v("line-strong")}`,
  background: v("surface-raised"),
  color: v("ink"),
  cursor: "pointer",
  transition: `background-color ${v("duration-fast")} ${v("ease-out")}, transform ${v("duration-fast")} ${v("ease-spring")}`,
  "&:active": { transform: "scale(0.96)" },
  // Fond, bordure et coche : l'état choisi ne repose jamais sur la couleur seule.
  "&[aria-pressed='true']": {
    background: v("brand-tint"),
    borderColor: v("brand"),
    color: v("brand"),
  },
}));

export function Chip({ selected = false, count, type = "button", children, ...rest }: ChipProps) {
  return (
    <Root type={type} aria-pressed={selected} {...rest}>
      {selected && <Icon name="check" size={16} strokeWidth={2.25} />}
      {children}
      {count !== undefined && <span>{count}</span>}
    </Root>
  );
}
