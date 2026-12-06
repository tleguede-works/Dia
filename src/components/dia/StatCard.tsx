"use client";

import type { ReactNode } from "react";
import { styled, type CSSObject, type Theme } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Icon, type IconName } from "./Icon";
import { Skeleton } from "./Skeleton";
import type { StatusTone } from "./StatusPill";

export type StatCardProps = {
  label: string;
  value?: ReactNode;
  hint?: string;
  icon?: IconName;
  tone?: StatusTone;
  /** Destination de la liste filtrée correspondante : la carte devient un lien. */
  href?: string;
  loading?: boolean;
};

const cardStyles = (theme: Theme): CSSObject => ({
  display: "flex",
  alignItems: "flex-start",
  gap: theme.spacing(4),
  padding: theme.spacing(5),
  borderRadius: v("radius-lg"),
  background: v("surface-raised"),
  color: v("ink"),
  boxShadow: v("shadow-1"),
  textDecoration: "none",
  "& .icon": {
    display: "grid",
    placeItems: "center",
    flex: "none",
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: v("surface-200"),
    color: v("ink-muted"),
  },
  "&[data-tone='info'] .icon": { background: v("brand-tint"), color: v("brand") },
  "&[data-tone='positive'] .icon": { background: v("positive-tint"), color: v("positive") },
  "&[data-tone='attention'] .icon": { background: v("attention-tint"), color: v("attention") },
  "&[data-tone='negative'] .icon": { background: v("negative-tint"), color: v("negative") },
});

const Root = styled("div")(({ theme }) => cardStyles(theme));
const LinkRoot = styled("a")(({ theme }) => ({
  ...cardStyles(theme),
  "&:hover": { boxShadow: v("shadow-2") },
}));

const Label = styled("span")(({ theme }) => ({ ...theme.typography.label, color: v("ink-muted") }));
const Value = styled("span")(({ theme }) => ({ ...theme.typography.displayMd, display: "block" }));
const Hint = styled("span")(({ theme }) => ({ ...theme.typography.bodySm, color: v("ink-muted") }));

/** Le nombre est le message ; l'étiquette le porte seule, la teinte de l'icône n'est qu'un renfort. */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "neutral",
  href,
  loading,
}: StatCardProps) {
  const content = (
    <>
      {icon && (
        <span className="icon">
          <Icon name={icon} size={20} />
        </span>
      )}
      <div>
        <Label>{label}</Label>
        {loading ? <Skeleton w={64} h={32} /> : <Value>{value}</Value>}
        {hint && !loading && <Hint>{hint}</Hint>}
      </div>
    </>
  );
  return href ? (
    <LinkRoot href={href} data-tone={tone} aria-busy={loading || undefined}>
      {content}
    </LinkRoot>
  ) : (
    <Root data-tone={tone} aria-busy={loading || undefined}>
      {content}
    </Root>
  );
}
