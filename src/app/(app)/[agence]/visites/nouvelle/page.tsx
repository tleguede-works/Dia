import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { addDays, todayIn } from "@/lib/format/dates";
import { can } from "@/lib/permissions";
import {
  crmData,
  INQUIRY_CONVERTIBLE_STATUSES,
  VisitForm,
  type VisitFormDefaults,
} from "@/modules/crm";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { FormLayout, formContext } from "../../_components/form-layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.schedule.titleCreate };

type Props = {
  params: Promise<{ agence: string }>;
  searchParams: Promise<{ demande?: string }>;
};

const PERIOD_TIME = { morning: "09:00", afternoon: "14:00", any: "10:00" } as const;

// B-26 : programmer une visite, éventuellement depuis une demande (BO-07, BO-08, F.3).
export default screen(async function NewVisitPage({ params, searchParams }: Props) {
  const { agence } = await params;
  const query = await searchParams;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "visit.create")) redirect("/systeme/acces-refuse");

  const inquiry = query.demande ? await crmData.getInquiry(ctx, query.demande) : null;
  if (query.demande && !inquiry) notFound();
  if (inquiry && !INQUIRY_CONVERTIBLE_STATUSES.has(inquiry.status)) {
    redirect(`/${ctx.agency.slug}/demandes/${inquiry.id}`);
  }

  const [agents, settings] = await Promise.all([
    platformData.listAssignableAgents(ctx),
    platformData.getSettings(ctx),
  ]);
  const base = `/${ctx.agency.slug}`;
  const context = inquiry ? await formContext(ctx, base, inquiry) : undefined;
  const today = todayIn(settings.timezone);
  const defaults: VisitFormDefaults = {
    date: inquiry?.preferredDate ?? addDays(today, 1),
    time: PERIOD_TIME[inquiry?.preferredPeriod ?? "any"],
    agentId: agents[0]?.id ?? "",
    note: "",
  };
  const text = fr.bo.visits.schedule;

  return (
    <Stack>
      <PageHeader
        title={text.titleCreate}
        description={
          inquiry ? `${inquiry.contactName} · ${inquiry.propertyTitle}` : ctx.agency.name
        }
        breadcrumb={
          inquiry
            ? [
                { label: fr.bo.inquiries.title, href: `${base}/demandes` },
                { label: inquiry.contactName, href: `${base}/demandes/${inquiry.id}` },
                { label: text.titleCreate },
              ]
            : [{ label: fr.bo.visits.title, href: `${base}/visites` }, { label: text.titleCreate }]
        }
      />
      <FormLayout context={context}>
        <VisitForm
          agencySlug={ctx.agency.slug}
          mode="create"
          inquiryId={inquiry?.id}
          defaults={defaults}
          agents={agents.map((agent) => ({ value: agent.id, label: agent.name }))}
          today={today}
          backHref={inquiry ? `${base}/demandes/${inquiry.id}` : `${base}/visites`}
          teamHref={`${base}/equipe`}
        />
      </FormLayout>
    </Stack>
  );
});
