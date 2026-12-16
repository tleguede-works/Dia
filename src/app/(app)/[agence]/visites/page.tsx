import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { crmData, type VisitItem } from "@/modules/crm";
import { can } from "@/lib/permissions";
import { requireContext } from "@/server/auth";
import { ListFilters, type FilterItem } from "../_components/list-filters";
import { Controls, Stack } from "../_components/layout";
import { visitColumns } from "../_components/table-columns";
import { screen } from "../_components/screen";
import { withThumbs, type WithThumb } from "../_components/with-thumbs";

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
  const items = await withThumbs(ctx, await crmData.listVisits(ctx, { when }));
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
      <PageHeader
        title={text.title}
        actions={
          can(ctx.role, "visit.create") ? (
            <ButtonLink href={`${base}/visites/nouvelle`} icon="calendar">
              {fr.bo.visits.schedule.titleCreate}
            </ButtonLink>
          ) : undefined
        }
      />
      <Controls>
        <ListFilters items={filters} label={text.title} />
      </Controls>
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
        <DataTable<WithThumb<VisitItem>>
          caption={text.title}
          rows={items}
          rowHref={(row) => `${base}/visites/${row.id}`}
          columns={[
            ...visitColumns.slice(0, 3),
            {
              key: "agentName",
              label: fr.bo.visits.detail.agent,
              render: (row) => row.agentName ?? fr.bo.common.emptyValue,
            },
            ...visitColumns.slice(3),
          ]}
        />
      )}
    </Stack>
  );
});
