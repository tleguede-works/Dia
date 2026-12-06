"use client";

import { useState } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { IconButton } from "./IconButton";

export type ReorderItem = { id: string; label: string; hint?: string };

export type ReorderListProps = {
  items: readonly ReorderItem[];
  onChange?: (items: readonly ReorderItem[]) => void;
};

const Root = styled("ol")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(2),
  margin: 0,
  padding: 0,
  listStyle: "none",
  "& li": {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(3),
    padding: `${theme.spacing(1)} ${theme.spacing(2)} ${theme.spacing(1)} ${theme.spacing(4)}`,
    borderRadius: v("radius-md"),
    background: v("surface-raised"),
    border: `1px solid ${v("line")}`,
  },
  "& .text": { flex: 1, minWidth: 0 },
  "& .hint": { ...theme.typography.caption, display: "block", color: v("ink-muted") },
}));

/** Déplace un élément d'un cran : `from` vers `to`, bornes comprises. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return [...list];
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Réordonnancement aux boutons (clavier et toucher) : chaque bouton nomme l'élément déplacé. */
export function ReorderList({ items, onChange }: ReorderListProps) {
  const [order, setOrder] = useState(items);
  const move = (from: number, to: number) => {
    const next = moveItem(order, from, to);
    setOrder(next);
    onChange?.(next);
  };
  return (
    <Root aria-label={fr.reorder.label}>
      {order.map((item, index) => (
        <li key={item.id}>
          <span className="text">
            {item.label}
            {item.hint && <span className="hint">{item.hint}</span>}
          </span>
          <IconButton
            icon="arrow-up"
            label={fr.reorder.up(item.label)}
            disabled={index === 0}
            onClick={() => move(index, index - 1)}
          />
          <IconButton
            icon="arrow-down"
            label={fr.reorder.down(item.label)}
            disabled={index === order.length - 1}
            onClick={() => move(index, index + 1)}
          />
        </li>
      ))}
    </Root>
  );
}
