"use client";

import { styled } from "@mui/material/styles";
import { Icon } from "@/components/dia/Icon";
import type { IconName } from "@/components/dia/icon-paths";
import { formatPhone } from "@/lib/format/phone";
import type { Agency } from "@/server/public";
import { v } from "@/theme/vars";

export type AgencyContactField = "phone" | "email" | "address" | "hours";

export type AgencyContactProps = {
  agency: Agency;
  /** Lignes affichées, dans cet ordre d'importance ; toutes par défaut. */
  fields?: readonly AgencyContactField[];
};

const ALL_FIELDS: readonly AgencyContactField[] = ["phone", "email", "address", "hours"];

const ICON_SIZE_PX = 18;

const Root = styled("address")(({ theme }) => ({
  fontStyle: "normal",
  display: "grid",
  margin: 0,
  "& .row": {
    ...theme.typography.body,
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    alignItems: "start",
    columnGap: theme.spacing(3),
    minHeight: 44,
    paddingBlock: theme.spacing(2.5),
    color: v("ink-muted"),
    "& svg": { marginTop: theme.spacing(0.75), color: v("ink-subtle") },
  },
  "& a.row": {
    textDecoration: "none",
    "&:hover": { color: v("ink"), textDecoration: "underline" },
  },
}));

type RowProps = { icon: IconName; text: string; href?: string };

function Row({ icon, text, href }: RowProps) {
  const content = (
    <>
      <Icon name={icon} size={ICON_SIZE_PX} />
      <span>{text}</span>
    </>
  );
  return href ? (
    <a className="row" href={href}>
      {content}
    </a>
  ) : (
    <div className="row">{content}</div>
  );
}

/** Coordonnées de l'agence (PUB-11) : numéro appelable, e-mail, adresse, horaires. */
export function AgencyContact({ agency, fields = ALL_FIELDS }: AgencyContactProps) {
  const show = (field: AgencyContactField) => fields.includes(field);
  return (
    <Root>
      {show("phone") && (
        <Row icon="phone" text={formatPhone(agency.phone_e164)} href={`tel:${agency.phone_e164}`} />
      )}
      {show("email") && agency.email && (
        <Row icon="file" text={agency.email} href={`mailto:${agency.email}`} />
      )}
      {show("address") && agency.address && <Row icon="pin" text={agency.address} />}
      {show("hours") && agency.opening_hours && <Row icon="clock" text={agency.opening_hours} />}
    </Root>
  );
}
