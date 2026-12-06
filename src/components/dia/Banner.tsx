"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { TONE_ICONS, type StatusTone } from "./StatusPill";

export type BannerProps = {
  tone?: StatusTone;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
};

const Root = styled("div")(({ theme }) => ({
  ...theme.typography.body,
  display: "flex",
  alignItems: "flex-start",
  gap: theme.spacing(3),
  padding: `${theme.spacing(3.5)} ${theme.spacing(4)}`,
  borderRadius: v("radius-lg"),
  color: v("ink"),
  "& > svg": { flex: "none", marginTop: 1 },
  "&[data-tone='neutral']": { background: v("surface-200") },
  "&[data-tone='info']": { background: v("brand-tint"), "& > svg": { color: v("brand") } },
  "&[data-tone='positive']": {
    background: v("positive-tint"),
    "& > svg": { color: v("positive") },
  },
  "&[data-tone='attention']": {
    background: v("attention-tint"),
    "& > svg": { color: v("attention") },
  },
  "&[data-tone='negative']": {
    background: v("negative-tint"),
    "& > svg": { color: v("negative") },
  },
}));

const Body = styled("div")({
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: 2,
});
const Title = styled("strong")({ fontWeight: 700 });

export function Banner({ tone = "info", title, children, action, onClose }: BannerProps) {
  const icon = TONE_ICONS[tone] ?? "info";
  return (
    <Root data-tone={tone} role={tone === "negative" ? "alert" : "status"}>
      <Icon name={icon} size={20} />
      <Body>
        {title && <Title>{title}</Title>}
        {children && <span>{children}</span>}
        {action}
      </Body>
      {onClose && <IconButton icon="x" label={fr.common.close} onClick={onClose} />}
    </Root>
  );
}
