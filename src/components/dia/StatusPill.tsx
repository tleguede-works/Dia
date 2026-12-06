"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Icon, type IconName } from "./Icon";

export type StatusTone = "neutral" | "info" | "attention" | "positive" | "negative";

export type StatusPillProps = { tone?: StatusTone; children?: ReactNode };

// Chaque ton porte une icône en plus du mot (accessibility.md §When Writing) ; le neutre n'en a pas.
export const TONE_ICONS: Record<StatusTone, IconName | null> = {
  neutral: null,
  info: "info",
  positive: "check",
  attention: "clock",
  negative: "x",
};

const Root = styled("span")(({ theme }) => ({
  ...theme.typography.caption,
  fontWeight: 600,
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(1.5),
  height: 28,
  padding: `0 ${theme.spacing(3)}`,
  borderRadius: v("radius-pill"),
  whiteSpace: "nowrap",
  "&[data-tone='neutral']": { background: v("surface-200"), color: v("ink-muted") },
  "&[data-tone='info']": { background: v("brand-tint"), color: v("brand") },
  "&[data-tone='positive']": { background: v("positive-tint"), color: v("positive") },
  "&[data-tone='attention']": { background: v("attention-tint"), color: v("attention") },
  "&[data-tone='negative']": { background: v("negative-tint"), color: v("negative") },
}));

export function StatusPill({ tone = "neutral", children }: StatusPillProps) {
  const icon = TONE_ICONS[tone];
  return (
    <Root data-tone={tone}>
      {icon && <Icon name={icon} size={14} strokeWidth={2.25} />}
      {children}
    </Root>
  );
}
