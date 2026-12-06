import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can, scopeOf } from "@/lib/permissions";
import { catalogData, propertySteps, saveProperty } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { screen, type AgencyParams } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.createTitle };

// B-12 : assistant de création en 5 étapes (BO-02) ; sans `property.create`, E-02.
export default screen(async function NewPropertyPage({ params }: AgencyParams) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "property.create")) redirect("/systeme/acces-refuse");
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
        title={fr.bo.properties.createTitle}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `/${ctx.agency.slug}/biens` },
          { label: fr.bo.properties.createTitle },
        ]}
      />
      <DefForm
        title={fr.bo.properties.createTitle}
        steps={steps}
        action={saveProperty.bind(null, ctx.agency.slug, null)}
        submitLabel={fr.bo.properties.form.saveDraft}
        cancelHref={`/${ctx.agency.slug}/biens`}
      />
    </Stack>
  );
});
