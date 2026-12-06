"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

export type FormSectionProps = {
  title: string;
  description?: string;
  /** Colonnes de champs à droite : 1 à 3, 2 par défaut. Une seule colonne sous 900 px. */
  columns?: 1 | 2 | 3;
  children: ReactNode;
};

const DEFAULT_COLUMNS = 2;

const Root = styled("section")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  padding: `${theme.spacing(6)} 0`,
  borderBottom: `1px solid ${v("line")}`,
  "@media (min-width: 900px)": { gridTemplateColumns: "1fr 2fr", gap: theme.spacing(8) },
  "& h2": { ...theme.typography.titleMd, margin: 0 },
  "& .description": {
    ...theme.typography.bodySm,
    margin: `${theme.spacing(1)} 0 0`,
    color: v("ink-muted"),
  },
  "& .fields": {
    display: "grid",
    gap: theme.spacing(4),
    alignContent: "start",
    gridTemplateColumns: "1fr",
    "@media (min-width: 640px)": { gridTemplateColumns: "repeat(var(--cols), 1fr)" },
  },
}));

export function FormSection({
  title,
  description,
  columns = DEFAULT_COLUMNS,
  children,
}: FormSectionProps) {
  return (
    <Root>
      <div>
        <h2>{title}</h2>
        {description && <p className="description">{description}</p>}
      </div>
      <div className="fields" style={{ "--cols": columns } as React.CSSProperties}>
        {children}
      </div>
    </Root>
  );
}
