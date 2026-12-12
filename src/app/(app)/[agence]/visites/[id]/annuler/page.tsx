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
  cancelVisit,
  canCancelVisit,
  canReadVisit,
  cancelVisitSteps,
  crmData,
} from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.cancel.title };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-29 : annuler une visite avec un motif obligatoire (F.3) ; une visite terminale ne s'annule plus.
export default screen(async function CancelVisitPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "visit.cancel")) redirect("/systeme/acces-refuse");
  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();
  if (!canReadVisit(ctx, visit)) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;
  const back = `${base}/visites/${id}`;
  const text = fr.bo.visits;
  return (
    <Stack>
      <PageHeader
        title={text.cancel.title}
        description={`${visit.propertyTitle} · ${formatDate(visit.startsAt)} · ${formatTime(visit.startsAt)}`}
        breadcrumb={[
          { label: text.title, href: `${base}/visites` },
          { label: visit.propertyTitle, href: back },
          { label: text.cancel.title },
        ]}
      />
      {canCancelVisit(ctx, visit) ? (
        <DefForm
          title={text.cancel.title}
          steps={cancelVisitSteps()}
          action={cancelVisit.bind(null, ctx.agency.slug, id)}
          submitLabel={text.cancel.submit}
          cancelHref={back}
        />
      ) : (
        <Banner tone="info">
          <p>{text.cancel.terminal}</p>
          <ButtonLink href={back} variant="secondary">
            {fr.bo.common.back}
          </ButtonLink>
        </Banner>
      )}
    </Stack>
  );
});
