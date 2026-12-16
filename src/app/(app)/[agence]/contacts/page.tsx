import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { MediaCell } from "@/components/dia/MediaCell";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { StatusPill } from "@/components/dia/StatusPill";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { formatPhone } from "@/lib/format/phone";
import { can } from "@/lib/permissions";
import { CONTACT_STAGES, crmData, type ContactItem } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { ListFilters, ListSearch, type FilterItem } from "../_components/list-filters";
import { Controls, Stack } from "../_components/layout";
import { screen } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.contacts.title };

type Props = {
  params: Promise<{ agence: string }>;
  searchParams: Promise<{ q?: string; etape?: string }>;
};

// B-30 : liste des contacts, recherche et filtre par étape (BO-09).
export default screen(async function ContactsPage({ params, searchParams }: Props) {
  const { agence } = await params;
  const query = await searchParams;
  const { ctx } = await requireContext(agence);
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.contacts;
  const q = query.q?.trim() ?? "";
  const stage = CONTACT_STAGES.find((value) => value === query.etape);
  const items = await crmData.listContacts(ctx, { q, stage });
  const filtered = Boolean(q || stage);

  const href = (next?: string) => {
    const search = new URLSearchParams();
    if (next) search.set("etape", next);
    if (q) search.set("q", q);
    const suffix = search.toString();
    return suffix ? `${base}/contacts?${suffix}` : `${base}/contacts`;
  };
  const filters: FilterItem[] = [
    { id: "all", label: fr.bo.common.all, href: href(), active: !stage },
    ...CONTACT_STAGES.map((value) => ({
      id: value,
      label: fr.labels.stage[value].label,
      href: href(value),
      active: stage === value,
    })),
  ];

  return (
    <Stack>
      <PageHeader
        title={text.title}

        actions={
          can(ctx.role, "contact.create") ? (
            <ButtonLink href={`${base}/contacts/nouveau`} icon="plus">
              {text.form.titleCreate}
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
          hidden={{ etape: stage }}
        />
        <ListFilters items={filters} label={text.title} />
      </Controls>
      {items.length === 0 ? (
        <EmptyState
          title={filtered ? text.list.filteredEmpty : text.list.emptyTitle}
          text={filtered ? undefined : text.list.emptyText}
          action={
            filtered ? (
              <ButtonLink href={`${base}/contacts`} variant="secondary">
                {fr.filters.clear}
              </ButtonLink>
            ) : can(ctx.role, "contact.create") ? (
              <ButtonLink href={`${base}/contacts/nouveau`} icon="plus">
                {text.form.titleCreate}
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <DataTable<ContactItem>
          caption={text.title}
          rows={items}
          rowHref={(row) => `${base}/contacts/${row.id}`}
          columns={[
            {
              key: "name",
              label: text.columns.name,
              media: true,
              render: (row) => (
                <MediaCell
                  person={row.name}
                  title={row.name}
                  subtitle={row.phone ? formatPhone(row.phone) : fr.bo.common.emptyValue}
                />
              ),
            },
            {
              key: "stage",
              label: text.columns.stage,
              render: (row) => {
                const entry = fr.labels.stage[row.stage];
                return <StatusPill tone={entry.tone}>{entry.label}</StatusPill>;
              },
            },
            {
              key: "createdAt",
              label: text.columns.created,
              num: true,
              render: (row) => formatDate(row.createdAt),
            },
          ]}
        />
      )}
    </Stack>
  );
});
