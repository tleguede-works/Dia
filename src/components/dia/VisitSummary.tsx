"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { cardSurface } from "./card-surface";
import { Icon, type IconName } from "./Icon";
import { Motif } from "./Motif";
import { StatusPill, type StatusTone } from "./StatusPill";

export type VisitSummaryProps = {
  property: string;
  district: string;
  photo?: string;
  /** « 05/12/2026 » ou « vendredi 4 décembre 2026 » : déjà formaté (src/lib/format). */
  date: string;
  /** « 14 h 30 », déjà formaté. */
  time: string;
  agent: string;
  reference?: string;
  /** Mot du statut : la couleur ne le porte jamais seule. */
  status: string;
  statusTone?: StatusTone;
  /** Libellés des trois blocs de lecture. */
  labels: { date: string; time: string; agent: string; reference: string };
  actions?: ReactNode;
};

const THUMB_PX = 88;

const Root = styled("article")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  ...cardSurface(theme),
  "& .head": { display: "flex", gap: theme.spacing(4) },
  "& .thumb": {
    width: THUMB_PX,
    height: THUMB_PX,
    flex: "none",
    borderRadius: v("radius-md"),
    overflow: "hidden",
    background: v("surface-200"),
  },
  "& .thumb img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  "& h3": { ...theme.typography.titleSm, margin: `${theme.spacing(2)} 0 0` },
  "& .district": { ...theme.typography.bodySm, color: v("ink-muted") },
  // Les trois blocs passent à la ligne sous 400 px au lieu de se serrer.
  "& .grid": {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(4),
    paddingTop: theme.spacing(4),
    borderTop: `1px solid ${v("line")}`,
  },
  "& .meta": { display: "flex", alignItems: "center", gap: theme.spacing(2), flex: "1 1 120px" },
  "& .meta dt": { ...theme.typography.caption, color: v("ink-muted") },
  "& .meta dd": { ...theme.typography.label, margin: 0 },
  "& .foot": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing(3),
  },
  "& .ref": { ...theme.typography.caption, color: v("ink-muted") },
}));

function Meta({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <dl className="meta">
      <Icon name={icon} size={18} />
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    </dl>
  );
}

/** Carte d'une visite : le bien se reconnaît à sa vignette, le statut se lit au-dessus du titre. */
export function VisitSummary({
  property,
  district,
  photo,
  date,
  time,
  agent,
  reference,
  status,
  statusTone = "attention",
  labels,
  actions,
}: VisitSummaryProps) {
  return (
    <Root>
      <div className="head">
        <span className="thumb">
          {photo ? (
            <Image
              src={photo}
              alt={`${property}, ${district}`}
              width={THUMB_PX}
              height={THUMB_PX}
              loading="lazy"
              unoptimized
            />
          ) : (
            <Motif />
          )}
        </span>
        <div>
          <StatusPill tone={statusTone}>{status}</StatusPill>
          <h3>{property}</h3>
          <span className="district">{district}</span>
        </div>
      </div>
      <div className="grid">
        <Meta icon="calendar" label={labels.date} value={date} />
        <Meta icon="clock" label={labels.time} value={time} />
        <Meta icon="user" label={labels.agent} value={agent} />
      </div>
      {(reference || actions) && (
        <div className="foot">
          {reference && <span className="ref">{`${labels.reference} ${reference}`}</span>}
          {actions}
        </div>
      )}
    </Root>
  );
}
