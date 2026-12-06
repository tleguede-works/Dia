"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Icon, type IconName } from "./Icon";
import type { StatusTone } from "./StatusPill";

export type TimelineItem = {
  title: string;
  /** Date ou heure déjà formatée (src/lib/format). */
  time: string;
  text?: string;
  by?: string;
  icon?: IconName;
  tone?: StatusTone;
};

export type TimelineProps = { items: readonly TimelineItem[] };

const Root = styled("ol")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  margin: 0,
  padding: 0,
  listStyle: "none",
  "& li": { display: "flex", gap: theme.spacing(4) },
  "& .dot": {
    display: "grid",
    placeItems: "center",
    flex: "none",
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: v("surface-200"),
    color: v("ink-muted"),
  },
  "& li[data-tone='info'] .dot": { background: v("brand-tint"), color: v("brand") },
  "& li[data-tone='positive'] .dot": { background: v("positive-tint"), color: v("positive") },
  "& li[data-tone='attention'] .dot": { background: v("attention-tint"), color: v("attention") },
  "& li[data-tone='negative'] .dot": { background: v("negative-tint"), color: v("negative") },
  "& strong": { ...theme.typography.label, display: "block" },
  "& .meta": { ...theme.typography.caption, color: v("ink-muted") },
  "& p": { ...theme.typography.body, margin: `${theme.spacing(1)} 0 0` },
}));

/** Du plus récent au plus ancien : l'ordre est celui des `items` reçus. */
export function Timeline({ items }: TimelineProps) {
  return (
    <Root>
      {items.map((item) => (
        <li key={`${item.time}-${item.title}`} data-tone={item.tone ?? "neutral"}>
          <span className="dot">
            <Icon name={item.icon ?? "dot"} size={16} />
          </span>
          <div>
            <strong>{item.title}</strong>
            <span className="meta">{item.by ? `${item.time} · ${item.by}` : item.time}</span>
            {item.text && <p>{item.text}</p>}
          </div>
        </li>
      ))}
    </Root>
  );
}
