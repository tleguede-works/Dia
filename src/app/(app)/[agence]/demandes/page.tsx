import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { crmData, INQUIRY_STATUSES, type InquiryItem } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { ListFilters, type FilterItem } from "../_components/list-filters";
import { Stack } from "../_components/layout";
import { Pill } from "../_components/pills";
import { screen } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.inquiries.title };

type Props = {
  params: Promise<{ agence: string }>;
  searchParams: Promise<{ statut?: string }>;
};

const STATUS_TABS = INQUIRY_STATUSES;

// B-20 : liste des demandes, filtre par statut (BO-07).
export default screen(async function InquiriesPage({ params, searchParams }: Props) {
  const { agence } = await params;
  const query = await searchParams;
  const { ctx } = await requireContext(agence);
  const base = `/${ctx.agency.slug}`;
  const status = STATUS_TABS.find((value) => value === query.statut);
  const items = await crmData.listInquiries(ctx, { status });
  const text = fr.bo.inquiries;
  const label = (value: string) =>
    (fr.labels.inquiry as Record<string, { label: string }>)[value]?.label ?? value;

  const href = (next?: string) => (next ? `${base}/demandes?statut=${next}` : `${base}/demandes`);
  const filters: FilterItem[] = [
    { id: "all", label: fr.bo.common.all, href: href(), active: !status },
    ...STATUS_TABS.map((value) => ({
      id: value,
      label: label(value),
      href: href(value),
      active: status === value,
    })),
  ];

  return (
    <Stack>
      <PageHeader title={text.title} description={ctx.agency.name} />
      <ListFilters items={filters} label={text.title} />
      {items.length === 0 ? (
        <EmptyState
          title={status ? text.list.filteredEmpty : text.list.emptyTitle}
          text={status ? undefined : text.list.emptyText}
          action={
            status ? (
              <ButtonLink href={`${base}/demandes`} variant="secondary">
                {fr.filters.clear}
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <DataTable<InquiryItem>
          caption={text.title}
          rows={items}
          rowHref={(row) => `${base}/demandes/${row.id}`}
          columns={[
            { key: "contactName", label: text.columns.contact },
            { key: "propertyTitle", label: text.columns.property },
            {
              key: "kind",
              label: text.columns.kind,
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
          ]}
        />
      )}
    </Stack>
  );
});
