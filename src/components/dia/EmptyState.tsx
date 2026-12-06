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

const Title = styled("h2")(({ theme }) => ({ ...theme.typography.titleLg, margin: 0 }));

const Text = styled("p")(({ theme }) => ({
  ...theme.typography.body,
  margin: 0,
  maxWidth: "36ch",
  color: v("ink-muted"),
}));

export function EmptyState({ title, text, action, variant = "discs" }: EmptyStateProps) {
  return (
    <Root role="status">
      <Art>
        <Motif variant={variant} />
      </Art>
      <Title>{title}</Title>
      {text && <Text>{text}</Text>}
      {action}
    </Root>
  );
}
