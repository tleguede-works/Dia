"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Avatar } from "./Avatar";
import { ButtonLink } from "./Button";
import { HeaderRoot } from "./HeaderShell";
import { StatusPill, type StatusTone } from "./StatusPill";

export type DetailHeaderProps = {
  title: string;
  subtitle?: string;
  /** Le statut est un mot et une icône, jamais une couleur seule. */
  status?: { tone: StatusTone; label: string };
  /** Valeur mise en avant sous le titre (prix d'un bien). */
  lead?: string;
  /** Nom d'une personne : ses initiales précèdent le titre (contact, membre). */
  person?: string;
  meta?: readonly { label: string; value: string }[];
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
};

const AVATAR_PX = 56;

const Top = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  justifyContent: "space-between",
  gap: theme.spacing(4, 6),
}));

const Identity = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(4),
  minWidth: 0,
  flex: "1 1 22rem",
  "& .text": { display: "grid", gap: theme.spacing(2), minWidth: 0 },
}));

const Title = styled("h1")(({ theme }) => ({
  ...theme.typography.displayMd,
  margin: 0,
  overflowWrap: "anywhere",
}));

const Line = styled("div")(({ theme }) => ({
  ...theme.typography.body,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: theme.spacing(2, 3),
  color: v("ink-muted"),
  "& .lead": { ...theme.typography.priceLg, color: v("ink"), fontVariantNumeric: "tabular-nums" },
}));

// Les actions passent sous le titre et prennent toute la largeur sur téléphone : un libellé long
// (« Changer l'étape ou ajouter une note ») va à la ligne au lieu de déborder.
const Actions = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
  [theme.breakpoints.down("sm")]: {
    width: "100%",
    "& > *": { flex: "1 1 100%" },
    "& a, & button": { whiteSpace: "normal", textAlign: "center" },
  },
}));

const Meta = styled("dl")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3, 8),
  margin: 0,
  paddingTop: theme.spacing(4),
  borderTop: `1px solid ${v("line")}`,
  "& div": { display: "grid", gap: theme.spacing(1) },
  "& dt": { ...theme.typography.caption, color: v("ink-muted") },
  "& dd": { ...theme.typography.label, margin: 0, fontVariantNumeric: "tabular-nums" },
}));

export function DetailHeader({
  title,
  subtitle,
  status,
  lead,
  person,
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
      <Top>
        <Identity>
          {person && <Avatar name={person} size={AVATAR_PX} />}
          <div className="text">
            <Title>{title}</Title>
            {(status || subtitle || lead) && (
              <Line>
                {lead && <span className="lead">{lead}</span>}
                {status && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
                {subtitle && <span>{subtitle}</span>}
              </Line>
            )}
          </div>
        </Identity>
        {actions && <Actions>{actions}</Actions>}
      </Top>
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
