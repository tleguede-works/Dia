import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { catalogData, featureProperty, featureSteps } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.feature.title };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-14 : mettre en avant jusqu'à une date, dans la limite de `max_featured` (BO-04, H.6).
export default screen(async function FeaturePropertyPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "property.feature")) redirect("/systeme/acces-refuse");
  const [property, counts] = await Promise.all([
    catalogData.getProperty(ctx, id),
    catalogData.getCounts(ctx),
  ]);
  if (!property) notFound();
  return (
    <Stack>
      <PageHeader
        title={fr.bo.properties.feature.title}
        description={`${property.title} · ${counts.featured}/${counts.maxFeatured}`}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `/${ctx.agency.slug}/biens` },
          { label: property.title, href: `/${ctx.agency.slug}/biens/${id}` },
          { label: fr.bo.properties.feature.title },
        ]}
      />
      <DefForm
        title={fr.bo.properties.feature.title}
        steps={featureSteps(counts.maxFeatured)}
        action={featureProperty.bind(null, ctx.agency.slug, id)}
        submitLabel={fr.bo.properties.feature.submit}
        cancelHref={`/${ctx.agency.slug}/biens/${id}`}
      />
    </Stack>
  );
});
