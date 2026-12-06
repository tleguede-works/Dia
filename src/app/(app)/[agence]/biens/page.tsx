import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { catalogData, type PropertyFilters } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { CreateFab } from "../_components/CreateFab";
import { Stack } from "../_components/layout";
import { FilterChips, Pager } from "../_components/ListControls";
import { PropertyCards } from "../_components/PropertyCards";
import { screen, type AgencyParams } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.title };

type PropertiesPageProps = AgencyParams & {
  searchParams: Promise<{ statut?: string; page?: string }>;
};

const STATUSES = ["draft", "published", "reserved", "rented", "sold", "archived"] as const;

// B-10 : liste des biens en cartes avec photo ; statut et page vivent dans l'URL (BO-03).
export default screen(async function PropertiesPage({ params, searchParams }: PropertiesPageProps) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const query = await searchParams;
  const status = STATUSES.find((s) => s === query.statut);
  const filters: PropertyFilters = { status, page: Math.max(Number(query.page) || 1, 1) };
  const [{ items, total, pageSize }, counts] = await Promise.all([
    catalogData.listProperties(ctx, filters),
    catalogData.getCounts(ctx),
  ]);
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.properties;
  const canCreate = can(ctx.role, "property.create");
  return (
    <Stack>
      <PageHeader
        title={text.title}
        actions={
          canCreate ? (
            <ButtonLink href={`${base}/biens/nouveau`} icon="plus">
              {text.create}
            </ButtonLink>
          ) : undefined
        }
      />
      <FilterChips
        param="statut"
        label={text.filterLabel}
        value={status ?? ""}
        items={[
          { id: "", label: text.filterAll, count: counts.total },
          ...STATUSES.map((s) => ({
            id: s,
            label: fr.labels.property[s].label,
            count: counts.byStatus[s] ?? 0,
          })),
        ]}
      />
      {items.length === 0 ? (
        status ? (
          <EmptyState
            title={text.emptyFilter.title}
            text={text.emptyFilter.text}
            action={
              <ButtonLink href={`${base}/biens`} variant="secondary">
                {text.emptyFilter.clear}
              </ButtonLink>
            }
          />
        ) : (
          <EmptyState
            title={text.emptyList.title}
            text={text.emptyList.text}
            action={
              canCreate ? (
                <ButtonLink href={`${base}/biens/nouveau`}>{text.create}</ButtonLink>
              ) : undefined
            }
          />
        )
      ) : (
        <PropertyCards items={items} base={base} />
      )}
      <Pager page={filters.page ?? 1} total={total} pageSize={pageSize} />
      {canCreate && <CreateFab href={`${base}/biens/nouveau`} label={text.create} />}
    </Stack>
  );
});
