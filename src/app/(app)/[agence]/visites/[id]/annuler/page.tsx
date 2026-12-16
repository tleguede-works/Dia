import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { CancelVisitForm, crmData, VISIT_TERMINAL_STATUSES } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { FormLayout, formContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.cancel.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-29 : annuler une visite, motif obligatoire (BO-08, F.3).
export default screen(async function CancelVisitPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "visit.cancel")) redirect("/systeme/acces-refuse");

  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();
  const base = `/${ctx.agency.slug}`;
  if (VISIT_TERMINAL_STATUSES.has(visit.status)) redirect(`${base}/visites/${visit.id}`);

  const context = await formContext(ctx, base, visit);
  return (
    <Stack>
      <PageHeader
        title={fr.bo.visits.cancel.title}
        description={`${visit.contactName} · ${visit.propertyTitle}`}
        breadcrumb={[
          { label: fr.bo.visits.title, href: `${base}/visites` },
          { label: visit.propertyReference, href: `${base}/visites/${visit.id}` },
          { label: fr.bo.visits.cancel.title },
        ]}
      />
      <FormLayout context={context}>
        <CancelVisitForm
          agencySlug={ctx.agency.slug}
          visitId={visit.id}
          backHref={`${base}/visites/${visit.id}`}
        />
      </FormLayout>
    </Stack>
  );
});
