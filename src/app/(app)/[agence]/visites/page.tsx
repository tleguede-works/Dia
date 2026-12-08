import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import { crmData, type VisitItem } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { ListFilters, type FilterItem } from "../_components/list-filters";
import { Stack } from "../_components/layout";
import { Pill } from "../_components/pills";
import { screen } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.title };

type Props = {
  params: Promise<{ agence: string }>;
  searchParams: Promise<{ quand?: string }>;
};

// B-23 : liste des visites, à venir ou passées (BO-08).
export default screen(async function VisitsPage({ params, searchParams }: Props) {
  const { agence } = await params;
  const query = await searchParams;
  const { ctx } = await requireContext(agence);
  const base = `/${ctx.agency.slug}`;
  const when = query.quand === "passe" ? "past" : "upcoming";
  const items = await crmData.listVisits(ctx, { when });
  const text = fr.bo.visits;
  const filters: FilterItem[] = [
    {
      id: "upcoming",
      label: text.list.upcoming,
      href: `${base}/visites`,
      active: when === "upcoming",
    },
    {
      id: "past",
      label: text.list.past,
      href: `${base}/visites?quand=passe`,
      active: when === "past",
    },
  ];

  return (
    <Stack>
      <PageHeader title={text.title} description={ctx.agency.name} />
      <ListFilters items={filters} label={text.title} />
      {items.length === 0 ? (
        <EmptyState
          title={text.list.emptyTitle}
          text={when === "past" ? text.list.emptyPast : text.list.emptyUpcoming}
          action={
            when === "past" ? (
              <ButtonLink href={`${base}/visites`} variant="secondary">
                {text.list.upcoming}
              </ButtonLink>
            ) : (
              <ButtonLink href={`${base}/demandes`} variant="secondary">
                {fr.bo.inquiries.title}
              </ButtonLink>
            )
          }
        />
      ) : (
        <DataTable<VisitItem>
          caption={text.title}
          rows={items}
          rowHref={(row) => `${base}/visites/${row.id}`}
          columns={[
            {
              key: "startsAt",
              label: fr.bo.common.date,
              num: true,
              render: (row) => `${formatDate(row.startsAt)} · ${formatTime(row.startsAt)}`,
            },
            { key: "propertyTitle", label: fr.bo.inquiries.columns.property },
            { key: "contactName", label: fr.bo.inquiries.columns.contact },
            {
              key: "agentName",
              label: fr.bo.visits.detail.agent,
              render: (row) => row.agentName ?? fr.bo.common.emptyValue,
            },
            {
              key: "status",
              label: fr.bo.common.status,
              render: (row) => <Pill group="visit" value={row.status} />,
            },
          ]}
        />
      )}
    </Stack>
  );
});
