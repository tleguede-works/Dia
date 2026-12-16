import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { dateInputIn, timeInputIn, todayIn } from "@/lib/format/dates";
import { can } from "@/lib/permissions";
import { crmData, VisitForm, VISIT_ACTIVE_STATUSES, type VisitFormDefaults } from "@/modules/crm";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { FormLayout, formContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.schedule.titleEdit };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-26 en modification : changer le jour, l'heure ou l'agent d'une visite affectée (F.3).
export default screen(async function EditVisitPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "visit.assign")) redirect("/systeme/acces-refuse");

  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();
  const base = `/${ctx.agency.slug}`;
  if (!VISIT_ACTIVE_STATUSES.has(visit.status)) {
    redirect(`${base}/visites/${visit.id}`);
  }

  const [agents, settings] = await Promise.all([
    platformData.listAssignableAgents(ctx),
    platformData.getSettings(ctx),
  ]);
  const zone = settings.timezone;
  const defaults: VisitFormDefaults = {
    date: dateInputIn(visit.startsAt, zone),
    time: timeInputIn(visit.startsAt, zone),
    agentId: visit.agentId ?? agents[0]?.id ?? "",
    note: "",
  };
  const text = fr.bo.visits.schedule;

  const context = await formContext(ctx, base, visit);
  return (
    <Stack>
      <PageHeader
        title={text.titleEdit}
        description={`${visit.contactName} · ${visit.propertyTitle}`}
        breadcrumb={[
          { label: fr.bo.visits.title, href: `${base}/visites` },
          { label: visit.propertyReference, href: `${base}/visites/${visit.id}` },
          { label: text.titleEdit },
        ]}
      />
      <FormLayout context={context}>
        <VisitForm
          agencySlug={ctx.agency.slug}
          mode="edit"
          visitId={visit.id}
          defaults={defaults}
          agents={agents.map((agent) => ({ value: agent.id, label: agent.name }))}
          today={todayIn(zone)}
          backHref={`${base}/visites/${visit.id}`}
          teamHref={`${base}/equipe`}
        />
      </FormLayout>
    </Stack>
  );
});
