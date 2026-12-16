import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { daysSince } from "@/lib/freshness";
import { scopeOf } from "@/lib/permissions";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { catalogData, ConfirmPropertyForm } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { FormLayout, propertyContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.confirm.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-16 : confirmer la disponibilité d'un bien (BO-05).
export default screen(async function ConfirmPropertyPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const scope = scopeOf(ctx.role, "property.confirm");
  if (!scope) redirect("/systeme/acces-refuse");

  const detail = await catalogData.getProperty(ctx, id);
  if (!detail) notFound();
  if (scope === "own" && detail.agentId !== ctx.memberId) redirect("/systeme/acces-refuse");
  if (detail.status !== PROPERTY_STATUS.published && detail.status !== PROPERTY_STATUS.reserved) {
    notFound();
  }

  const base = `/${ctx.agency.slug}`;
  const context = await propertyContext(ctx, base, detail);
  return (
    <Stack>
      <PageHeader
        title={fr.bo.properties.confirm.title}
        description={detail.title}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `${base}/biens` },
          { label: detail.reference, href: `${base}/biens/${detail.id}` },
          { label: fr.bo.properties.detail.confirm },
        ]}
      />
      <FormLayout context={context}>
        <ConfirmPropertyForm
          agencySlug={ctx.agency.slug}
          propertyId={detail.id}
          staleDays={daysSince(detail.confirmedAt)}
        />
      </FormLayout>
    </Stack>
  );
});
