import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { crmData, type InquiryStatus } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../_components/layout";
import { FilterChips, Pager } from "../_components/ListControls";
import { Pill } from "../_components/pills";
import { screen, type AgencyParams } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.inquiries.title };

type InquiriesPageProps = AgencyParams & {
  searchParams: Promise<{ statut?: string; page?: string }>;
};

const PAGE_SIZE = 20; // H.10

const STATUSES: readonly InquiryStatus[] = ["new", "qualified", "converted", "refused", "closed"];

// B-20 : liste des demandes ; l'agent ne voit que celles des biens dont il est l'agent (G.3).
export default screen(async function InquiriesPage({ params, searchParams }: InquiriesPageProps) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const query = await searchParams;
  const status = STATUSES.find((value) => value === query.statut);
  const page = Math.max(Number(query.page) || 1, 1);
  const [items, counts] = await Promise.all([
    crmData.listInquiries(ctx, { status, page }),
    crmData.getInquiryCounts(ctx),
  ]);
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.inquiries;
  const total = STATUSES.reduce((sum, value) => sum + counts[value], 0);
  return (
    <Stack>
      <PageHeader title={text.title} />
      <FilterChips
        param="statut"
        label={text.filterLabel}
        value={status ?? ""}
        items={[
          { id: "", label: text.filterAll, count: total },
          ...STATUSES.map((value) => ({
            id: value,
            label: fr.labels.inquiry[value].label,
            count: counts[value],
          })),
        ]}
      />
      {items.length === 0 ? (
        status ? (
          <EmptyState
            title={text.emptyFilter.title}
            text={text.emptyFilter.text}
            action={
              <ButtonLink href={`${base}/demandes`} variant="secondary">
                {text.emptyFilter.clear}
              </ButtonLink>
            }
          />
        ) : (
          <EmptyState title={text.emptyList.title} text={text.emptyList.text} />
        )
      ) : (
        <DataTable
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
      <Pager page={page} total={status ? counts[status] : total} pageSize={PAGE_SIZE} />
    </Stack>
  );
});
