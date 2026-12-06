"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { HeaderRoot, HeaderRow } from "./HeaderShell";
import { ButtonLink } from "./Button";
import { StatusPill, type StatusTone } from "./StatusPill";

export type DetailHeaderProps = {
  title: string;
  subtitle?: string;
  /** Le statut est un mot et une icône, jamais une couleur seule. */
  status?: { tone: StatusTone; label: string };
  meta?: readonly { label: string; value: string }[];
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
};

const Title = styled("h1")(({ theme }) => ({ ...theme.typography.displayMd, margin: 0 }));
const Subtitle = styled("p")(({ theme }) => ({
  ...theme.typography.body,
  margin: 0,
  color: v("ink-muted"),
}));

const Meta = styled("dl")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: `${theme.spacing(2)} ${theme.spacing(6)}`,
  margin: 0,
  "& dt": { ...theme.typography.caption, color: v("ink-muted") },
  "& dd": { ...theme.typography.label, margin: 0 },
}));

export function DetailHeader({
  title,
  subtitle,
  status,
  meta,
  backHref,
  backLabel = fr.common.back,
  actions,
}: DetailHeaderProps) {
  return (
    <HeaderRoot>
      {backHref && (
        <div>
          <ButtonLink href={backHref} variant="ghost" size="sm" icon="arrow-left">
            {backLabel}
          </ButtonLink>
        </div>
      )}
      <HeaderRow>
        <div>
          <Title>{title}</Title>
          {subtitle && <Subtitle>{subtitle}</Subtitle>}
          {status && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
        </div>
        {actions}
      </HeaderRow>
      {meta && meta.length > 0 && (
        <Meta>
          {meta.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </Meta>
      )}
    </HeaderRoot>
  );
}
