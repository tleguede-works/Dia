import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { formDate, formTime } from "@/lib/format/dates";
import {
  assignableAgents,
  canReadVisit,
  crmData,
  isTerminalVisit,
  updateVisit,
  visitScheduleSteps,
} from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.form.editTitle };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-26 (modifier) : date, heure et agent d'une visite qui n'est pas terminale (F.3).
export default screen(async function EditVisitPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "visit.assign")) redirect("/systeme/acces-refuse");
  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();
  if (!canReadVisit(ctx, visit)) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;
  const back = `${base}/visites/${id}`;
  const text = fr.bo.visits;
  const agents = await assignableAgents(ctx);
  return (
    <Stack>
      <PageHeader
        title={text.form.editTitle}
        description={`${visit.propertyTitle} · ${visit.contactName}`}
        breadcrumb={[
          { label: text.title, href: `${base}/visites` },
          { label: visit.propertyTitle, href: back },
          { label: text.form.editTitle },
        ]}
      />
      {isTerminalVisit(visit) ? (
        <Banner tone="info">
          <p>{text.form.terminal}</p>
          <ButtonLink href={back} variant="secondary">
            {fr.bo.common.back}
          </ButtonLink>
        </Banner>
      ) : agents.length === 0 ? (
        <Banner tone="attention">
          <p>
            <strong>{text.form.noAgent.title}</strong>
          </p>
          <p>{text.form.noAgent.text}</p>
          <ButtonLink href={`${base}/equipe`} variant="secondary" icon="user">
            {text.form.noAgent.action}
          </ButtonLink>
        </Banner>
      ) : (
        <DefForm
          title={text.form.editTitle}
          steps={visitScheduleSteps({ agents })}
          defaults={{
            date: formDate(visit.startsAt),
            time: formTime(visit.startsAt),
            ...(visit.agentId ? { agent: visit.agentId } : {}),
          }}
          action={updateVisit.bind(null, ctx.agency.slug, id)}
          submitLabel={text.form.save}
          cancelHref={back}
        />
      )}
    </Stack>
  );
});
