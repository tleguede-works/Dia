"use client";

import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { VISUALLY_HIDDEN } from "./visually-hidden";
import { Icon, type IconName } from "./Icon";

export type FeatureItem = { label: string; icon?: IconName; off?: boolean };

export type FeatureListProps = { items: readonly FeatureItem[]; columns?: 1 | 2 | 3 };

const DEFAULT_COLUMNS = 2;

const Root = styled("ul")(({ theme }) => ({
  ...theme.typography.body,
  display: "grid",
  gap: theme.spacing(3),
  margin: 0,
  padding: 0,
  listStyle: "none",
  // Une colonne sous 520 px, comme DescriptionList : un libellé long ne se coupe pas en trois lignes.
  gridTemplateColumns: "minmax(0, 1fr)",
  "@media (min-width: 520px)": { gridTemplateColumns: "repeat(var(--cols), minmax(0, 1fr))" },
  "& li": { display: "flex", alignItems: "center", gap: theme.spacing(3) },
  "& li svg": { flexShrink: 0 },
  // Un équipement absent reste visible, barré et annoncé « non disponible ».
  "& li[data-off='true']": { color: v("ink-subtle"), textDecoration: "line-through" },
  "& .sr": VISUALLY_HIDDEN,
}));

export function FeatureList({ items, columns = DEFAULT_COLUMNS }: FeatureListProps) {
  return (
    <Root style={{ "--cols": columns } as React.CSSProperties}>
      {items.map((item) => (
        <li key={item.label} data-off={item.off ?? false}>
          <Icon name={item.icon ?? "check"} size={18} />
          <span>{item.label}</span>
          {item.off && <span className="sr">{fr.common.unavailable}</span>}
        </li>
      ))}
    </Root>
  );
}
