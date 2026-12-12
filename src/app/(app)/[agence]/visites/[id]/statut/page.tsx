import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import { can } from "@/lib/permissions";
import {
  canReadVisit,
  canUpdateVisitStatus,
  crmData,
  setVisitStatus,
  visitStatusSteps,
} from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.status.title };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-67 : effectuée ou client absent, seulement après l'heure de la visite (F.3).
export default screen(async function VisitStatusPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "visit.update_status")) redirect("/systeme/acces-refuse");
  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();
  if (!canReadVisit(ctx, visit)) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;
  const back = `${base}/visites/${id}`;
  const text = fr.bo.visits;
  const started = Date.parse(visit.startsAt) <= Date.now();
  const canSetStatus = canUpdateVisitStatus(ctx, visit);
  return (
    <Stack>
      <PageHeader
        title={text.status.title}
        description={`${visit.propertyTitle} · ${formatDate(visit.startsAt)} · ${formatTime(visit.startsAt)}`}
        breadcrumb={[
          { label: text.title, href: `${base}/visites` },
          { label: visit.propertyTitle, href: back },
          { label: text.status.title },
        ]}
      />
      {visit.status === "assigned" && !started ? (
        <Banner tone="attention">
          <p>{text.status.notStarted}</p>
          <ButtonLink href={back} variant="secondary">
            {fr.bo.common.back}
          </ButtonLink>
        </Banner>
      ) : canSetStatus ? (
        <DefForm
          title={text.status.title}
          steps={visitStatusSteps()}
          action={setVisitStatus.bind(null, ctx.agency.slug, id)}
          submitLabel={text.status.submit}
          cancelHref={back}
        />
      ) : (
        <Banner tone="info">
          <p>{text.status.terminal}</p>
          <ButtonLink href={back} variant="secondary">
            {fr.bo.common.back}
          </ButtonLink>
        </Banner>
      )}
    </Stack>
  );
});
