"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Motif } from "./Motif";

export type SystemKind = "notfound" | "forbidden" | "error" | "maintenance" | "offline";

export type SystemPageProps = {
  kind: SystemKind;
  /** Code affiché dans le disque (404, 403, 500) ; absent pour maintenance et hors ligne. */
  code?: string;
  title?: string;
  text?: string;
  /** Heure de retour, référence d'incident. */
  detail?: ReactNode;
  /** Toujours une sortie claire : accueil, réessayer ou recherche. */
  actions: ReactNode;
  /** Intègre la page à une zone de contenu plutôt qu'à l'écran entier. */
  inline?: boolean;
};

const DISC_PX = 132;

const Root = styled("main")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: theme.spacing(4),
  minHeight: "100dvh",
  padding: theme.spacing(8),
  textAlign: "center",
  color: v("ink"),
  "&[data-inline='true']": { minHeight: 0, padding: theme.spacing(10) },
  "& .disc": {
    position: "relative",
    width: DISC_PX,
    height: DISC_PX,
    borderRadius: "50%",
    overflow: "hidden",
  },
  "& .code": {
    ...theme.typography.displayLg,
    position: "absolute",
    inset: 0,
    display: "grid",
    placeItems: "center",
    color: v("on-brand"),
    background: v("brand"),
    margin: theme.spacing(8),
    borderRadius: "50%",
  },
  "& h1": { ...theme.typography.displayMd, margin: 0 },
  "& p": { ...theme.typography.body, margin: 0, maxWidth: "44ch", color: v("ink-muted") },
  "& .detail": { ...theme.typography.bodySm, color: v("ink-muted") },
  "& .actions": {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: theme.spacing(3),
  },
}));

/** Une page = un titre, une phrase d'explication, une sortie claire ; jamais « Erreur » seul. */
export function SystemPage({
  kind,
  code,
  title,
  text,
  detail,
  actions,
  inline = false,
}: SystemPageProps) {
  const defaults = fr.system[kind];
  return (
    <Root as={inline ? "section" : "main"} data-inline={inline}>
      <div className="disc" aria-hidden="true">
        <Motif variant="discs" />
        {code && <span className="code">{code}</span>}
      </div>
      <h1>{title ?? defaults.title}</h1>
      <p>{text ?? defaults.text}</p>
      {detail && <div className="detail">{detail}</div>}
      <div className="actions">{actions}</div>
    </Root>
  );
}
