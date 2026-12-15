"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { Icon } from "@/components/dia/Icon";
import type { IconName } from "@/components/dia/icon-paths";
import { Motif } from "@/components/dia/Motif";
import { v } from "@/theme/vars";

export type ContactChannel = {
  id: string;
  icon: IconName;
  title: string;
  value: string;
  hint: string;
  href: string;
  external?: boolean;
};

export type ContactChannelsProps = { title: string; channels: readonly ContactChannel[] };

export type ContactOfficeProps = { title: string; children: ReactNode; note: string };

const CHANNEL_ICON_PX = 22;
const ART_HEIGHT_PX = 104;
const NOTE_ICON_PX = 18;

/** P-07 : canaux à gauche, agence à droite dès la tablette. */
export const ContactLayout = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(8),
  alignItems: "start",
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "minmax(0, 1fr) minmax(18rem, 26rem)",
    columnGap: theme.spacing(12),
  },
}));

const Channels = styled("section")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  "& h2": { ...theme.typography.titleMd, margin: 0 },
  "& ul": { display: "grid", gap: theme.spacing(3), margin: 0, padding: 0, listStyle: "none" },
}));

const ChannelLink = styled("a")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr) auto",
  alignItems: "center",
  columnGap: theme.spacing(4),
  minHeight: 44,
  padding: theme.spacing(5),
  borderRadius: v("radius-lg"),
  border: `1px solid ${v("line")}`,
  background: v("surface-raised"),
  color: v("ink"),
  textDecoration: "none",
  transition: `box-shadow ${v("duration-fast")} ${v("ease-out")}, border-color ${v("duration-fast")} ${v("ease-out")}`,
  "&:hover": { boxShadow: v("shadow-2"), borderColor: v("line-strong") },
  "& .badge": {
    display: "grid",
    placeItems: "center",
    width: 48,
    height: 48,
    borderRadius: v("radius-pill"),
    background: v("brand-tint"),
    color: v("brand"),
  },
  "& .text": { display: "grid", gap: theme.spacing(0.5), minWidth: 0 },
  "& .title": { ...theme.typography.titleSm },
  "& .value": { ...theme.typography.body, overflowWrap: "anywhere" },
  "& .hint": { ...theme.typography.bodySm, color: v("ink-muted") },
  "& .go": { color: v("ink-subtle") },
  // Le canal le plus rapide est mis en avant ; les autres restent en teinte de marque.
  "&[data-primary='true'] .badge": { background: v("brand"), color: v("on-brand") },
}));

export function ContactChannels({ title, channels }: ContactChannelsProps) {
  return (
    <Channels aria-labelledby="canaux">
      <h2 id="canaux">{title}</h2>
      <ul>
        {channels.map((channel, index) => (
          <li key={channel.id}>
            <ChannelLink
              data-primary={index === 0}
              href={channel.href}
              {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <span className="badge">
                <Icon name={channel.icon} size={CHANNEL_ICON_PX} />
              </span>
              <span className="text">
                <span className="title">{channel.title}</span>
                <span className="value">{channel.value}</span>
                <span className="hint">{channel.hint}</span>
              </span>
              <Icon className="go" name="chevron-right" />
            </ChannelLink>
          </li>
        ))}
      </ul>
    </Channels>
  );
}

const Office = styled("aside")(({ theme }) => ({
  overflow: "hidden",
  borderRadius: v("radius-xl"),
  border: `1px solid ${v("line")}`,
  background: v("surface-raised"),
  [theme.breakpoints.up("md")]: { position: "sticky", top: theme.spacing(24) },
  "& .art": { height: ART_HEIGHT_PX, borderBottom: `1px solid ${v("line")}` },
  "& .body": { display: "grid", gap: theme.spacing(3), padding: theme.spacing(6) },
  "& h2": { ...theme.typography.titleMd, margin: 0 },
  "& .note": {
    ...theme.typography.bodySm,
    display: "flex",
    gap: theme.spacing(2),
    alignItems: "start",
    marginTop: theme.spacing(2),
    padding: theme.spacing(4),
    borderRadius: v("radius-md"),
    background: v("surface-200"),
    color: v("ink"),
    "& svg": { flexShrink: 0, color: v("positive") },
  },
}));

/** Panneau de l'agence : adresse et horaires, avec la promesse de paiement après visite. */
export function ContactOffice({ title, children, note }: ContactOfficeProps) {
  return (
    <Office aria-labelledby="agence">
      <div className="art">
        <Motif />
      </div>
      <div className="body">
        <h2 id="agence">{title}</h2>
        {children}
        <p className="note">
          <Icon name="check" size={NOTE_ICON_PX} />
          <span>{note}</span>
        </p>
      </div>
    </Office>
  );
}
