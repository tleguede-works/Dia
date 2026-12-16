import type { DataTableColumn } from "@/components/dia/DataTable";
import { MediaCell } from "@/components/dia/MediaCell";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import type { InquiryItem, VisitItem } from "@/modules/crm";
import { Pill } from "./pills";
import type { WithThumb } from "./with-thumbs";

type PropertyRow = WithThumb<Pick<InquiryItem, "propertyTitle" | "propertyReference">>;

/** Le bien concerné, en vignette : même colonne dans les demandes et les visites. */
function propertyColumn<Row extends PropertyRow>(): DataTableColumn<Row> {
  return {
    key: "propertyTitle",
    label: fr.bo.inquiries.columns.property,
    media: true,
    render: (row) => (
      <MediaCell photo={row.thumb} title={row.propertyTitle} subtitle={row.propertyReference} />
    ),
  };
}

/** Colonnes communes d'une liste de demandes (B-06, B-20) : qui, pour quel bien, quand. */
export const inquiryColumns: readonly DataTableColumn<WithThumb<InquiryItem>>[] = [
  {
    key: "contactName",
    label: fr.bo.inquiries.columns.contact,
    media: true,
    render: (row) => (
      <MediaCell
        person={row.contactName}
        title={row.contactName}
        subtitle={fr.labels.kind[row.kind]}
      />
    ),
  },
  propertyColumn(),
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
export const visitColumns: readonly DataTableColumn<WithThumb<VisitItem>>[] = [
  {
    key: "startsAt",
    label: fr.bo.common.date,
    num: true,
    render: (row) => `${formatDate(row.startsAt)} · ${formatTime(row.startsAt)}`,
  },
  propertyColumn(),
  {
    key: "contactName",
    label: fr.bo.inquiries.columns.contact,
    media: true,
    render: (row) => <MediaCell person={row.contactName} title={row.contactName} />,
  },
  {
    key: "status",
    label: fr.bo.common.status,
    render: (row) => <Pill group="visit" value={row.status} />,
  },
];
