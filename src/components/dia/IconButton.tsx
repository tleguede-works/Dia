"use client";

import type { ButtonHTMLAttributes } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon, type IconName } from "./Icon";

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  icon: IconName;
  /** Nom accessible et infobulle : obligatoire, une icône seule ne se lit pas. */
  label: string;
  raised?: boolean;
};

const Root = styled("button")({
  display: "inline-grid",
  placeItems: "center",
  width: TOUCH_TARGET_PX,
  height: TOUCH_TARGET_PX,
  flex: "none",
  borderRadius: "50%",
  border: "1px solid transparent",
  background: "transparent",
  color: v("ink"),
  cursor: "pointer",
  transition: `background-color ${v("duration-fast")} ${v("ease-out")}, transform ${v("duration-fast")} ${v("ease-out")}`,
  "&:hover": { background: v("surface-200") },
  "&:active": { transform: "scale(0.94)" },
  "&[data-raised='true']": { background: v("surface-raised"), boxShadow: v("shadow-1") },
  "&:disabled": { opacity: 0.4, cursor: "not-allowed" },
});

export function IconButton({
  icon,
  label,
  raised = false,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <Root type={type} aria-label={label} title={label} data-raised={raised} {...rest}>
      <Icon name={icon} size={20} />
    </Root>
  );
}
