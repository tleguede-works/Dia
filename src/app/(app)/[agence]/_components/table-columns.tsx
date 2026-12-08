import type { DataTableColumn } from "@/components/dia/DataTable";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import type { InquiryItem, VisitItem } from "@/modules/crm";
import { Pill } from "./pills";

/** Colonnes communes d'une liste de demandes (B-06, B-20). */
export const inquiryColumns: readonly DataTableColumn<InquiryItem>[] = [
  { key: "contactName", label: fr.bo.inquiries.columns.contact },
  { key: "propertyTitle", label: fr.bo.inquiries.columns.property },
  {
    key: "kind",
    label: fr.bo.inquiries.columns.kind,
    render: (row) => fr.labels.kind[row.kind],
  },
  {
    key: "createdAt",
    label: fr.bo.common.date,
    num: true,
    render: (row) => formatDate(row.createdAt),
  },
  {
    key: "status",
    label: fr.bo.common.status,
    render: (row) => <Pill group="inquiry" value={row.status} />,
  },
];

/** Colonnes communes d'une liste de visites (B-06, B-23). */
export const visitColumns: readonly DataTableColumn<VisitItem>[] = [
  {
    key: "startsAt",
    label: fr.bo.common.date,
    num: true,
    render: (row) => `${formatDate(row.startsAt)} · ${formatTime(row.startsAt)}`,
  },
  { key: "propertyTitle", label: fr.bo.inquiries.columns.property },
  { key: "contactName", label: fr.bo.inquiries.columns.contact },
  {
    key: "status",
    label: fr.bo.common.status,
    render: (row) => <Pill group="visit" value={row.status} />,
  },
];
