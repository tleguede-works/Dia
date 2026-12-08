import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { FeatureForm, catalogData } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.features.form.titleEdit };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-40 : modifier une caractéristique (BO-06).
export default screen(async function EditFeaturePage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");

  const item = (await catalogData.listFeatures(ctx)).find((feature) => feature.id === id);
  if (!item) notFound();
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.catalog.features.form.titleEdit}
        description={item.name}
        breadcrumb={[
          { label: fr.bo.catalog.features.title, href: `${base}/catalogue/caracteristiques` },
          { label: item.name, href: `${base}/catalogue/caracteristiques/${item.id}` },
          { label: fr.bo.catalog.features.form.titleEdit },
        ]}
      />
      <FeatureForm
        agencySlug={ctx.agency.slug}
        mode="edit"
        featureId={item.id}
        defaults={{
          name: item.name,
          icon: item.icon,
          valueType: item.valueType,
          unit: item.unit ?? "",
          category: item.category,
          isFilterable: item.isFilterable,
          isActive: item.isActive,
        }}
        backHref={`${base}/catalogue/caracteristiques`}
      />
    </Stack>
  );
});
