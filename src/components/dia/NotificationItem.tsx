"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Icon, type IconName } from "./Icon";

export type NotificationItemProps = {
  icon?: IconName;
  title: string;
  text?: string;
  /** Date ou heure déjà formatée. */
  time: string;
  unread?: boolean;
  /** Une action au plus par notification. */
  action?: ReactNode;
};

const Root = styled("li")(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(4),
  padding: theme.spacing(4),
  listStyle: "none",
  borderBottom: `1px solid ${v("line")}`,
  "&[data-unread='true']": { background: v("brand-tint") },
  "& .icon": {
    display: "grid",
    placeItems: "center",
    flex: "none",
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: v("surface-200"),
    color: v("ink-muted"),
  },
  "& strong": { ...theme.typography.label, display: "block" },
  "& p": { ...theme.typography.body, margin: 0, color: v("ink-muted") },
  "& .meta": { ...theme.typography.caption, color: v("ink-muted") },
  "& .unread": { fontWeight: 700, color: v("brand"), marginRight: theme.spacing(2) },
}));

export function NotificationItem({
  icon = "bell",
  title,
  text,
  time,
  unread = false,
  action,
}: NotificationItemProps) {
  return (
    <Root data-unread={unread}>
      <span className="icon">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <strong>{title}</strong>
        {text && <p>{text}</p>}
        <span className="meta">
          {/* « Non lue » est écrit : le fond teinté n'est qu'un renfort. */}
          {unread && <span className="unread">{fr.notification.unread}</span>}
          {time}
        </span>
        {action}
      </div>
    </Root>
  );
}
