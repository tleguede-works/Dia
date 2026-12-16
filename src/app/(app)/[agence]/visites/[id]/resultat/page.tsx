import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { scopeOf } from "@/lib/permissions";
import { crmData, VISIT_ACTIVE_STATUSES, VisitOutcomeForm } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { FormLayout, formContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.outcome.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-67 : résultat d'une visite, seulement après son heure (BO-08, F.3).
export default screen(async function VisitOutcomePage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const scope = scopeOf(ctx.role, "visit.update_status");
  if (!scope) redirect("/systeme/acces-refuse");

  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();
  const base = `/${ctx.agency.slug}`;
  if (scope === "own" && visit.agentId !== ctx.memberId) redirect("/systeme/acces-refuse");
  if (!VISIT_ACTIVE_STATUSES.has(visit.status)) {
    redirect(`${base}/visites/${visit.id}`);
  }

  const context = await formContext(ctx, base, visit);
  return (
    <Stack>
      <PageHeader
        title={fr.bo.visits.outcome.title}
        description={`${visit.contactName} · ${visit.propertyTitle}`}
        breadcrumb={[
          { label: fr.bo.visits.title, href: `${base}/visites` },
          { label: visit.propertyReference, href: `${base}/visites/${visit.id}` },
          { label: fr.bo.visits.outcome.title },
        ]}
      />
      {Date.parse(visit.startsAt) > Date.now() ? (
        <Banner tone="attention">{fr.bo.visits.outcome.tooEarly}</Banner>
      ) : (
        <FormLayout context={context}>
          <VisitOutcomeForm
            agencySlug={ctx.agency.slug}
            visitId={visit.id}
            backHref={`${base}/visites/${visit.id}`}
          />
        </FormLayout>
      )}
    </Stack>
  );
});
