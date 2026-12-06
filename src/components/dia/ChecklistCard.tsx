"use client";

import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { cardSurface } from "./card-surface";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { Icon } from "./Icon";

export type ChecklistItem = {
  id: string;
  label: string;
  hint?: string;
  done?: boolean;
  href: string;
};

export type ChecklistCardProps = { title: string; items: readonly ChecklistItem[] };

const Root = styled("section")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  ...cardSurface(theme),
  "& h2": { ...theme.typography.titleMd, margin: 0 },
  "& .count": { ...theme.typography.label, color: v("ink-muted") },
  "& progress": { width: "100%", height: 8, accentColor: v("brand") },
  "& ul": { display: "grid", gap: theme.spacing(1), margin: 0, padding: 0, listStyle: "none" },
  "& a": {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(3),
    minHeight: TOUCH_TARGET_PX,
    color: v("ink"),
    textDecoration: "none",
  },
  "& li[data-done='true'] a": { color: v("ink-muted") },
  "& .hint": { ...theme.typography.bodySm, display: "block", color: v("ink-muted") },
  "& .state": {
    ...theme.typography.caption,
    marginLeft: "auto",
    color: v("positive"),
    fontWeight: 600,
  },
}));

/** Étapes de mise en route : le compte est écrit (« 2 sur 5 »), la barre ne suffit pas. */
export function ChecklistCard({ title, items }: ChecklistCardProps) {
  const done = items.filter((item) => item.done).length;
  return (
    <Root>
      <h2>{title}</h2>
      <span className="count">{fr.checklist.count(done, items.length)}</span>
      <progress
        value={done}
        max={items.length}
        aria-label={fr.checklist.count(done, items.length)}
      />
      <ul>
        {items.map((item) => (
          <li key={item.id} data-done={item.done ?? false}>
            <a href={item.href}>
              <Icon name={item.done ? "check" : "dot"} size={18} />
              <span>
                {item.label}
                {item.hint && <span className="hint">{item.hint}</span>}
              </span>
              {item.done && <span className="state">{fr.checklist.done}</span>}
            </a>
          </li>
        ))}
      </ul>
    </Root>
  );
}
