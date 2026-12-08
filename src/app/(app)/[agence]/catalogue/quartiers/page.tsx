import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { StatusPill } from "@/components/dia/StatusPill";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { catalogData, type NeighborhoodItem } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { ListFilters, type FilterItem } from "../../_components/list-filters";
import { Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.neighborhoods.title };

type Props = { params: Promise<{ agence: string }> };

// B-41 : quartiers (BO-19).
export default screen(async function CatalogNeighborhoodsPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");

  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.catalog;
  const items = await catalogData.listNeighborhoods(ctx);
  const tabs: FilterItem[] = [
    { id: "types", label: text.nav.types, href: `${base}/catalogue` },
    {
      id: "features",
      label: text.nav.features,
      href: `${base}/catalogue/caracteristiques`,
    },
    {
      id: "neighborhoods",
      label: text.nav.neighborhoods,
      href: `${base}/catalogue/quartiers`,
      active: true,
    },
  ];

  return (
    <Stack>
      <PageHeader
        title={text.neighborhoods.title}
        description={ctx.agency.name}
        actions={
          <ButtonLink href={`${base}/catalogue/quartiers/nouveau`} icon="plus">
            {text.neighborhoods.create}
          </ButtonLink>
        }
      />
      <ListFilters items={tabs} label={text.title} />
      {items.length === 0 ? (
        <EmptyState
          title={text.neighborhoods.emptyTitle}
          text={text.neighborhoods.emptyText}
          action={
            <ButtonLink href={`${base}/catalogue/quartiers/nouveau`} icon="plus">
              {text.neighborhoods.create}
            </ButtonLink>
          }
        />
      ) : (
        <DataTable<NeighborhoodItem>
          caption={text.neighborhoods.title}
          rows={items}
          rowHref={(row) => `${base}/catalogue/quartiers/${row.id}`}
          columns={[
            { key: "name", label: text.neighborhoods.columns.name },
            {
              key: "propertyCount",
              label: text.neighborhoods.columns.usage,
              num: true,
              render: (row) => text.list.used(row.propertyCount),
            },
            {
              key: "isActive",
              label: text.neighborhoods.columns.state,
              render: (row) => (
                <StatusPill tone={row.isActive ? "positive" : "neutral"}>
                  {row.isActive ? text.list.active : text.list.inactive}
                </StatusPill>
              ),
            },
          ]}
        />
      )}
    </Stack>
  );
});
