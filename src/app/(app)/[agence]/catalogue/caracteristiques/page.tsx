import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { catalogData, type FeatureItem } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { ListFilters, type FilterItem } from "../../_components/list-filters";
import { Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.features.title };

type Props = { params: Promise<{ agence: string }> };

// B-39 : caractéristiques (BO-06).
export default screen(async function CatalogFeaturesPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");

  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.catalog;
  const features = await catalogData.listFeatures(ctx);
  const tabs: FilterItem[] = [
    { id: "types", label: text.nav.types, href: `${base}/catalogue` },
    {
      id: "features",
      label: text.nav.features,
      href: `${base}/catalogue/caracteristiques`,
      active: true,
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
        title={text.features.title}
        description={ctx.agency.name}
        actions={
          <ButtonLink href={`${base}/catalogue/caracteristiques/nouveau`} icon="plus">
            {text.features.create}
          </ButtonLink>
        }
      />
      <ListFilters items={tabs} label={text.title} />
      {features.length === 0 ? (
        <EmptyState
          title={text.features.emptyTitle}
          text={text.features.emptyText}
          action={
            <ButtonLink href={`${base}/catalogue/caracteristiques/nouveau`} icon="plus">
              {text.features.create}
            </ButtonLink>
          }
        />
      ) : (
        <DataTable<FeatureItem>
          caption={text.features.title}
          rows={features}
          rowHref={(row) => `${base}/catalogue/caracteristiques/${row.id}`}
          columns={[
            { key: "name", label: text.features.columns.name },
            {
              key: "valueType",
              label: text.features.columns.type,
              render: (row) => fr.labels.featureType[row.valueType],
            },
            {
              key: "category",
              label: text.features.columns.category,
              render: (row) => fr.labels.featureCategory[row.category],
            },
            {
              key: "isFilterable",
              label: text.features.columns.filterable,
              render: (row) => (row.isFilterable ? fr.common.yes : fr.common.no),
            },
          ]}
        />
      )}
    </Stack>
  );
});
