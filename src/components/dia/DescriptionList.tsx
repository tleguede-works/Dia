"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";

export type DescriptionItem = { label: string; value?: ReactNode };

export type DescriptionListProps = {
  items: readonly DescriptionItem[];
  columns?: 1 | 2 | 3;
};

const DEFAULT_COLUMNS = 2;

const Root = styled("dl")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  margin: 0,
  // Une colonne sous 520 px (design/components/DescriptionList).
  gridTemplateColumns: "1fr",
  "@media (min-width: 520px)": { gridTemplateColumns: "repeat(var(--cols), 1fr)" },
  "& dt": { ...theme.typography.caption, color: v("ink-muted") },
  "& dd": { ...theme.typography.body, margin: 0, color: v("ink") },
}));

export function DescriptionList({ items, columns = DEFAULT_COLUMNS }: DescriptionListProps) {
  return (
    <Root style={{ "--cols": columns } as React.CSSProperties}>
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value ?? fr.common.notProvided}</dd>
        </div>
      ))}
    </Root>
  );
}
