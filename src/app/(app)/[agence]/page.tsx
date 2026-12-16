import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { ChecklistCard } from "@/components/dia/ChecklistCard";
import { EmptyState } from "@/components/dia/EmptyState";
import { MediaCell } from "@/components/dia/MediaCell";
import { PageHeader } from "@/components/dia/PageHeader";
import { Panel } from "@/components/dia/Panel";
import { RowList } from "@/components/dia/RowList";
import { StatCard } from "@/components/dia/StatCard";
import { fr } from "@/i18n/fr";
import { formatPrice } from "@/lib/format/currency";
import { formatDate, formatDateLong, formatDayMonth, formatTime } from "@/lib/format/dates";
import { can } from "@/lib/permissions";
import { catalogData } from "@/modules/catalog";
import { crmData } from "@/modules/crm";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Column, Columns, Stack, StatGrid } from "./_components/layout";
import { Pill } from "./_components/pills";
import { screen, type AgencyParams } from "./_components/screen";
import { withThumbs } from "./_components/with-thumbs";

export const metadata: Metadata = { title: fr.bo.home.title };

const LIST_LIMIT = 5;
const CONFIRM_LIMIT = 3;

// B-06 : les demandes à traiter passent avant tout le reste (ui-components.md §Screens).
export default screen(async function Dashboard({ params }: AgencyParams) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const base = `/${ctx.agency.slug}`;
  const [counts, propertyCounts, rawInquiries, rawVisits, toConfirm, onboarding] =
    await Promise.all([
      crmData.getCounts(ctx),
      catalogData.getCounts(ctx),
      crmData.listInquiries(ctx, { status: "new" }),
      crmData.listVisits(ctx, { when: "upcoming" }),
      catalogData.listPropertiesToConfirm(ctx),
      platformData.getOnboarding(ctx),
    ]);
  const [inquiries, visits] = await Promise.all([
    withThumbs(ctx, rawInquiries.slice(0, LIST_LIMIT)),
    withThumbs(ctx, rawVisits.slice(0, LIST_LIMIT)),
  ]);
  const text = fr.bo.home;
  const setupDone = onboarding.every((step) => step.done);
  return (
    <Stack>
      <PageHeader
        title={text.greeting(ctx.userName)}
        description={text.today(formatDateLong(new Date()))}
        actions={
          can(ctx.role, "property.create") ? (
            <ButtonLink href={`${base}/biens/nouveau`} icon="plus">
              {fr.bo.properties.create}
            </ButtonLink>
          ) : undefined
        }
      />
      <StatGrid>
        <StatCard
          label={text.cards.inquiries}
          value={counts.newInquiries}
          icon="message"
          tone={counts.newInquiries ? "attention" : "neutral"}
          href={`${base}/demandes?statut=new`}
        />
        <StatCard
          label={text.cards.visits}
          value={counts.upcomingVisits}
          icon="calendar"
          tone="info"
          href={`${base}/visites`}
        />
        <StatCard
          label={text.cards.toConfirm}
          value={propertyCounts.toConfirm}
          icon="clock"
          tone={propertyCounts.toConfirm ? "attention" : "neutral"}
          href={`${base}/biens/a-confirmer`}
        />
        <StatCard
          label={text.cards.toReassign}
          value={counts.toReassign}
          icon="refresh"
          tone={counts.toReassign ? "attention" : "neutral"}
          href={`${base}/visites`}
        />
      </StatGrid>
      <Columns>
        <Column>
          <Panel
            id="a-traiter"
            title={text.toProcess}
            icon="message"
            flush={inquiries.length > 0}
            action={
              rawInquiries.length > 0
                ? { label: text.seeAll, href: `${base}/demandes?statut=new` }
                : undefined
            }
          >
            {inquiries.length === 0 ? (
              <EmptyState title={text.noInquiries.title} text={text.noInquiries.text} />
            ) : (
              <RowList
                label={text.toProcess}
                items={inquiries.map((row) => ({
                  id: row.id,
                  href: `${base}/demandes/${row.id}`,
                  primary: (
                    <MediaCell
                      photo={row.thumb}
                      title={row.propertyTitle}
                      subtitle={`${fr.labels.kind[row.kind]} · ${formatDate(row.createdAt)}`}
                      size="md"
                    />
                  ),
                  secondary: (
                    <MediaCell
                      person={row.contactName}
                      title={row.contactName}
                      subtitle={row.propertyReference}
                    />
                  ),
                  status: <Pill group="inquiry" value={row.status} />,
                }))}
              />
            )}
          </Panel>
          {toConfirm.length > 0 && (
            <Panel
              id="a-reconfirmer"
              title={text.toConfirmTitle}
              icon="clock"
              flush
              action={{ label: text.seeAll, href: `${base}/biens/a-confirmer` }}
            >
              <RowList
                label={text.toConfirmTitle}
                items={toConfirm.slice(0, CONFIRM_LIMIT).map((row) => ({
                  id: row.id,
                  href: `${base}/biens/${row.id}`,
                  primary: (
                    <MediaCell
                      photo={row.photo}
                      title={row.title}
                      subtitle={`${row.reference} · ${row.neighborhoodName}`}
                      size="md"
                    />
                  ),
                  secondary:
                    row.price === null
                      ? fr.property.priceMissing
                      : formatPrice(row.price, row.period ?? "once"),
                  status: <Pill group="property" value={row.status} />,
                }))}
              />
            </Panel>
          )}
        </Column>
        <Column>
          <Panel
            id="prochaines-visites"
            title={text.upcomingVisits}
            icon="calendar"
            flush={visits.length > 0}
            action={
              rawVisits.length > 0 ? { label: text.seeAll, href: `${base}/visites` } : undefined
            }
          >
            {visits.length === 0 ? (
              <EmptyState title={text.noVisits.title} text={text.noVisits.text} />
            ) : (
              <RowList
                label={text.upcomingVisits}
                items={visits.map((row) => ({
                  id: row.id,
                  href: `${base}/visites/${row.id}`,
                  date: { ...formatDayMonth(row.startsAt), time: formatTime(row.startsAt) },
                  primary: (
                    <MediaCell
                      title={row.propertyTitle}
                      subtitle={row.contactName}
                      photo={row.thumb}
                    />
                  ),
                  status: <Pill group="visit" value={row.status} />,
                }))}
              />
            )}
          </Panel>
          {can(ctx.role, "settings.manage") && !setupDone && (
            <ChecklistCard
              title={fr.bo.onboarding.title}
              items={onboarding.map((step) => ({
                id: step.id,
                label: fr.bo.onboarding.steps[step.id].label,
                hint: fr.bo.onboarding.steps[step.id].hint,
                done: step.done,
                href: `${base}/premiers-pas`,
              }))}
            />
          )}
        </Column>
      </Columns>
    </Stack>
  );
});
