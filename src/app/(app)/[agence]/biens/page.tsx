import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { catalogData, type PropertyFilters } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { ListFilters, ListSearch, type FilterItem } from "../_components/list-filters";
import { Controls, Stack } from "../_components/layout";
import { screen } from "../_components/screen";
import { PropertyList } from "./_components/PropertyList";

export const metadata: Metadata = { title: fr.bo.properties.title };

type Props = {
  params: Promise<{ agence: string }>;
  searchParams: Promise<{ statut?: string; q?: string; page?: string }>;
};

const STATUS_TABS = [
  PROPERTY_STATUS.draft,
  PROPERTY_STATUS.published,
  PROPERTY_STATUS.reserved,
  PROPERTY_STATUS.rented,
  PROPERTY_STATUS.sold,
  PROPERTY_STATUS.archived,
] as const;

// B-10 : liste des biens, filtre par statut et recherche, dans l'URL (BO-03).
export default screen(async function PropertiesPage({ params, searchParams }: Props) {
  const { agence } = await params;
  const query = await searchParams;
  const { ctx } = await requireContext(agence);
  const base = `/${ctx.agency.slug}`;
  const status = STATUS_TABS.find((value) => value === query.statut);
  const filters: PropertyFilters = { status, q: query.q, page: Number(query.page) || 1 };
  const [result, counts] = await Promise.all([
    catalogData.listProperties(ctx, filters),
    catalogData.getCounts(ctx),
  ]);
  const text = fr.bo.properties;
  const q = query.q?.trim() ?? "";
  const filtered = Boolean(status || q);

  const href = (next?: string) => {
    const search = new URLSearchParams();
    if (next) search.set("statut", next);
    if (q) search.set("q", q);
    const suffix = search.toString();
    return suffix ? `${base}/biens?${suffix}` : `${base}/biens`;
  };
  const items: FilterItem[] = [
    { id: "all", label: fr.bo.common.all, href: href(), count: counts.total, active: !status },
    ...STATUS_TABS.map((value) => ({
      id: value,
      label: fr.labels.property[value].label,
      href: href(value),
      count: counts.byStatus[value] ?? 0,
      active: status === value,
    })),
  ];

  return (
    <Stack>
      <PageHeader
        title={text.title}

        actions={
          can(ctx.role, "property.create") ? (
            <ButtonLink href={`${base}/biens/nouveau`} icon="plus">
              {text.create}
            </ButtonLink>
          ) : undefined
        }
      />
      <Controls>
        <ListSearch
          label={text.list.searchLabel}
          placeholder={text.list.searchPlaceholder}
          defaultValue={q}
          submitLabel={fr.field.searchLabel}
          hidden={{ statut: status }}
        />
        <ListFilters items={items} label={text.title} />
      </Controls>
      {result.items.length === 0 ? (
        <EmptyState
          title={filtered ? text.list.filteredEmpty : text.list.emptyTitle}
          text={filtered ? undefined : text.list.emptyText}
          action={
            filtered ? (
              <ButtonLink href={`${base}/biens`} variant="secondary">
                {fr.filters.clear}
              </ButtonLink>
            ) : can(ctx.role, "property.create") ? (
              <ButtonLink href={`${base}/biens/nouveau`} icon="plus">
                {text.create}
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <PropertyList items={result.items} base={base} />
      )}
    </Stack>
  );
});
