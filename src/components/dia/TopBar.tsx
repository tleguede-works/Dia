"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export type TopBarProps = {
  title: string;
  subtitle?: string;
  /** Bouton menu ou retour, à gauche. */
  leading?: ReactNode;
  /** Au plus deux actions (IconButton) à droite. */
  trailing?: ReactNode;
};

const BAR_MAX_WIDTH_PX = 1280;

const Root = styled("header")(({ theme }) => ({
  position: "sticky",
  top: 0,
  zIndex: v("z-nav"),
  background: v("surface-glass"),
  backdropFilter: `blur(${v("blur-glass")})`,
  borderBottom: `1px solid ${v("line")}`,
  // Sans flou, la barre retombe sur un fond uni (design-system.md §Motion and glass).
  "@supports not (backdrop-filter: blur(1px))": { background: v("surface-100") },
  "& .inner": {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(3),
    width: "100%",
    maxWidth: BAR_MAX_WIDTH_PX,
    minHeight: 64,
    margin: "0 auto",
    padding: `0 ${theme.spacing(5)}`,
    [theme.breakpoints.up("md")]: { paddingInline: theme.spacing(8) },
  },
}));

const Titles = styled("div")({ flex: 1, minWidth: 0 });
const Title = styled("span")(({ theme }) => ({
  ...theme.typography.titleSm,
  display: "block",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
}));
const Subtitle = styled("span")(({ theme }) => ({
  ...theme.typography.caption,
  color: v("ink-muted"),
}));
const Trailing = styled("div")(({ theme }) => ({ display: "flex", gap: theme.spacing(1) }));

export function TopBar({ title, subtitle, leading, trailing }: TopBarProps) {
  return (
    <Root>
      <div className="inner">
        {leading}
        <Titles>
          <Title>{title}</Title>
          {subtitle && <Subtitle>{subtitle}</Subtitle>}
        </Titles>
        {trailing && <Trailing>{trailing}</Trailing>}
      </div>
    </Root>
  );
}
