import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { FeatureForm } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.features.form.titleCreate };

type Props = { params: Promise<{ agence: string }> };

// B-40 : créer une caractéristique (BO-06).
export default screen(async function NewFeaturePage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.catalog.features.form.titleCreate}
        description={ctx.agency.name}
        breadcrumb={[
          { label: fr.bo.catalog.features.title, href: `${base}/catalogue/caracteristiques` },
          { label: fr.bo.catalog.features.form.titleCreate },
        ]}
      />
      <FeatureForm
        agencySlug={ctx.agency.slug}
        mode="create"
        defaults={{
          name: "",
          icon: "check",
          valueType: "bool",
          unit: "",
          category: "interior",
          isFilterable: true,
          isActive: true,
        }}
        backHref={`${base}/catalogue/caracteristiques`}
      />
    </Stack>
  );
});
