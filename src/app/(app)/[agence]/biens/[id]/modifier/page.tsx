import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can, scopeOf } from "@/lib/permissions";
import { catalogData, propertySteps, saveProperty } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.editTitle };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-13 : modifier un bien avec le même assistant, prérempli (BO-02, VIS-02) ; sans `property.update`, E-02.
export default screen(async function EditPropertyPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "property.update")) redirect("/systeme/acces-refuse");
  const property = await catalogData.getProperty(ctx, id);
  if (!property) notFound();
  const [types, neighborhoods, features] = await Promise.all([
    catalogData.listTypes(ctx),
    catalogData.listNeighborhoods(ctx),
    catalogData.listFeatures(ctx),
  ]);
  const steps = propertySteps({
    types,
    neighborhoods,
    features,
    canSeeAddress: scopeOf(ctx.role, "property.exact_address") !== null,
  });
  return (
    <Stack>
      <PageHeader
        title={fr.bo.properties.editTitle}
        description={property.title}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `/${ctx.agency.slug}/biens` },
          { label: property.title, href: `/${ctx.agency.slug}/biens/${id}` },
          { label: fr.bo.properties.editTitle },
        ]}
      />
      <DefForm
        title={fr.bo.properties.editTitle}
        steps={steps}
        defaults={property.formValues}
        action={saveProperty.bind(null, ctx.agency.slug, id)}
        submitLabel={fr.bo.common.save}
        cancelHref={`/${ctx.agency.slug}/biens/${id}`}
      />
    </Stack>
  );
});
