import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import { crmData, type VisitFilters } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../_components/layout";
import { FilterChips, Pager } from "../_components/ListControls";
import { Pill } from "../_components/pills";
import { screen, type AgencyParams } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.title };

type VisitsPageProps = AgencyParams & {
  searchParams: Promise<{ quand?: string; page?: string }>;
};

const PAGE_SIZE = 20; // H.10

const WHEN = ["upcoming", "past"] as const;

// B-23 : liste des visites ; l'agent ne voit que les visites qui lui sont affectées (G.3).
export default screen(async function VisitsPage({ params, searchParams }: VisitsPageProps) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const query = await searchParams;
  const when = WHEN.find((value) => value === query.quand);
  const page = Math.max(Number(query.page) || 1, 1);
  const filters: VisitFilters = { when, page };
  const [items, counts] = await Promise.all([
    crmData.listVisits(ctx, filters),
    crmData.getVisitCounts(ctx),
  ]);
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.visits;
  const total = counts.upcoming + counts.past;
  return (
    <Stack>
      <PageHeader title={text.title} />
      <FilterChips
        param="quand"
        label={text.filterLabel}
        value={when ?? ""}
        items={[
          { id: "", label: text.filterAll, count: total },
          { id: "upcoming", label: text.filterUpcoming, count: counts.upcoming },
          { id: "past", label: text.filterPast, count: counts.past },
        ]}
      />
      {items.length === 0 ? (
        when ? (
          <EmptyState
            title={text.emptyFilter.title}
            text={text.emptyFilter.text}
            action={
              <ButtonLink href={`${base}/visites`} variant="secondary">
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
          rowHref={(row) => `${base}/visites/${row.id}`}
          columns={[
            {
              key: "startsAt",
              label: text.columns.when,
              num: true,
              render: (row) => `${formatDate(row.startsAt)} · ${formatTime(row.startsAt)}`,
            },
            { key: "propertyTitle", label: text.columns.property },
            { key: "contactName", label: text.columns.contact },
            {
              key: "agentName",
              label: text.columns.agent,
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
      <Pager
        page={page}
        total={when === "upcoming" ? counts.upcoming : when === "past" ? counts.past : total}
        pageSize={PAGE_SIZE}
      />
    </Stack>
  );
});
