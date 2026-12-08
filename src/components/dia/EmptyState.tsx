"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Motif, type MotifVariant } from "./Motif";

export type EmptyStateProps = {
  title: string;
  text?: string;
  /** Un Button : la prochaine étape (« Effacer les filtres », « Ajouter un bien »). */
  action?: ReactNode;
  variant?: MotifVariant;
  /** Niveau du titre : 1 quand l'état vide est le contenu principal de la page (P-06, P-11). */
  level?: 1 | 2;
};

const ART_SIZE_PX = 132;

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: theme.spacing(3),
  padding: `${theme.spacing(12)} ${theme.spacing(6)}`,
  textAlign: "center",
  color: v("ink"),
}));

const Art = styled("div")(({ theme }) => ({
  width: ART_SIZE_PX,
  height: ART_SIZE_PX,
  borderRadius: "50%",
  overflow: "hidden",
  marginBottom: theme.spacing(2),
}));

const TitleH2 = styled("h2")(({ theme }) => ({ ...theme.typography.titleLg, margin: 0 }));
const TitleH1 = styled("h1")(({ theme }) => ({ ...theme.typography.titleLg, margin: 0 }));

const Text = styled("p")(({ theme }) => ({
  ...theme.typography.body,
  margin: 0,
  maxWidth: "36ch",
  color: v("ink-muted"),
}));

export function EmptyState({ title, text, action, variant = "discs", level = 2 }: EmptyStateProps) {
  return (
    <Root role="status">
      <Art>
        <Motif variant={variant} />
      </Art>
      {level === 1 ? <TitleH1>{title}</TitleH1> : <TitleH2>{title}</TitleH2>}
      {text && <Text>{text}</Text>}
      {action}
    </Root>
  );
}
