import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { StatusPill } from "@/components/dia/StatusPill";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { catalogData, type TypeItem } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { ListFilters, type FilterItem } from "../_components/list-filters";
import { Stack } from "../_components/layout";
import { screen } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.types.title };

type Props = { params: Promise<{ agence: string }> };

// B-37 : types de biens (BO-06).
export default screen(async function CatalogTypesPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");

  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.catalog;
  const types = await catalogData.listTypes(ctx);
  const tabs: FilterItem[] = [
    { id: "types", label: text.nav.types, href: `${base}/catalogue`, active: true },
    {
      id: "features",
      label: text.nav.features,
      href: `${base}/catalogue/caracteristiques`,
    },
    {
      id: "neighborhoods",
      label: text.nav.neighborhoods,
      href: `${base}/catalogue/quartiers`,
    },
  ];

  return (
    <Stack>
      <PageHeader
        title={text.types.title}
        description={ctx.agency.name}
        actions={
          <ButtonLink href={`${base}/catalogue/types/nouveau`} icon="plus">
            {text.types.create}
          </ButtonLink>
        }
      />
      <ListFilters items={tabs} label={text.title} />
      {types.length === 0 ? (
        <EmptyState
          title={text.types.emptyTitle}
          text={text.types.emptyText}
          action={
            <ButtonLink href={`${base}/catalogue/types/nouveau`} icon="plus">
              {text.types.create}
            </ButtonLink>
          }
        />
      ) : (
        <DataTable<TypeItem>
          caption={text.types.title}
          rows={types}
          rowHref={(row) => `${base}/catalogue/types/${row.id}`}
          columns={[
            { key: "name", label: text.types.columns.name },
            {
              key: "propertyCount",
              label: text.types.columns.usage,
              num: true,
              render: (row) => text.list.used(row.propertyCount),
            },
            {
              key: "isActive",
              label: text.types.columns.state,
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
