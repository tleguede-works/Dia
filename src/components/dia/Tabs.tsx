"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";

export type TabItem = { id: string; label: string; count?: number };

export type TabsProps = {
  items: readonly TabItem[];
  value?: string;
  onChange?: (id: string) => void;
  /** Nom accessible de la liste d'onglets. */
  label: string;
};

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(1),
  overflowX: "auto",
  borderBottom: `1px solid ${v("line")}`,
}));

const Tab = styled("button")(({ theme }) => ({
  ...theme.typography.label,
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(2),
  minHeight: TOUCH_TARGET_PX,
  padding: `0 ${theme.spacing(4)}`,
  border: 0,
  borderBottom: "3px solid transparent",
  background: "transparent",
  color: v("ink-muted"),
  cursor: "pointer",
  whiteSpace: "nowrap",
  // L'onglet actif est souligné et en gras, jamais seulement coloré.
  "&[aria-selected='true']": { color: v("brand"), borderBottomColor: v("brand"), fontWeight: 700 },
  "& .count": {
    ...theme.typography.caption,
    padding: `0 ${theme.spacing(2)}`,
    borderRadius: v("radius-pill"),
    background: v("surface-200"),
    color: v("ink-muted"),
  },
}));

export function Tabs({ items, value, onChange, label }: TabsProps) {
  const base = useId();
  const [inner, setInner] = useState(items[0]?.id);
  const current = value ?? inner;
  const select = (id: string) => {
    setInner(id);
    onChange?.(id);
  };
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = items[(index + step + items.length) % items.length];
    select(next.id);
    document.getElementById(`${base}-${next.id}`)?.focus();
  };
  return (
    <Root role="tablist" aria-label={label}>
      {items.map((item, index) => (
        <Tab
          key={item.id}
          id={`${base}-${item.id}`}
          type="button"
          role="tab"
          aria-selected={item.id === current}
          tabIndex={item.id === current ? 0 : -1}
          onClick={() => select(item.id)}
          onKeyDown={(event) => onKeyDown(event, index)}
        >
          {item.label}
          {item.count !== undefined && <span className="count">{item.count}</span>}
        </Tab>
      ))}
    </Root>
  );
}
