import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { ChecklistCard } from "@/components/dia/ChecklistCard";
import { DataTable } from "@/components/dia/DataTable";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { StatCard } from "@/components/dia/StatCard";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { catalogData } from "@/modules/catalog";
import { crmData } from "@/modules/crm";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Block, Stack, StatGrid } from "./_components/layout";
import { inquiryColumns, visitColumns } from "./_components/table-columns";
import { screen, type AgencyParams } from "./_components/screen";

export const metadata: Metadata = { title: fr.bo.home.title };

const LIST_LIMIT = 5;

// B-06 : les demandes à traiter passent avant tout le reste (ui-components.md §Screens).
export default screen(async function Dashboard({ params }: AgencyParams) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const base = `/${ctx.agency.slug}`;
  const [counts, propertyCounts, inquiries, visits, onboarding] = await Promise.all([
    crmData.getCounts(ctx),
    catalogData.getCounts(ctx),
    crmData.listInquiries(ctx, { status: "new" }),
    crmData.listVisits(ctx, { when: "upcoming" }),
    platformData.getOnboarding(ctx),
  ]);
  const text = fr.bo.home;
  const setupDone = onboarding.every((step) => step.done);
  return (
    <Stack>
      <PageHeader
        title={text.greeting(ctx.userName)}
        description={ctx.agency.name}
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
      <Block aria-labelledby="a-traiter">
        <h2 id="a-traiter">{text.toProcess}</h2>
        {inquiries.length === 0 ? (
          <EmptyState title={text.noInquiries.title} text={text.noInquiries.text} />
        ) : (
          <DataTable
            caption={text.toProcess}
            rows={inquiries.slice(0, LIST_LIMIT)}
            rowHref={(row) => `${base}/demandes/${row.id}`}
            columns={inquiryColumns}
          />
        )}
        {inquiries.length > LIST_LIMIT && (
          <ButtonLink href={`${base}/demandes?statut=new`} variant="secondary">
            {text.seeAll}
          </ButtonLink>
        )}
      </Block>
      <Block aria-labelledby="prochaines-visites">
        <h2 id="prochaines-visites">{text.upcomingVisits}</h2>
        {visits.length === 0 ? (
          <EmptyState title={text.noVisits.title} text={text.noVisits.text} />
        ) : (
          <DataTable
            caption={text.upcomingVisits}
            rows={visits.slice(0, LIST_LIMIT)}
            rowHref={(row) => `${base}/visites/${row.id}`}
            columns={visitColumns}
          />
        )}
      </Block>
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
    </Stack>
  );
});
