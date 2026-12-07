import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { catalogData, PropertyForm } from "@/modules/catalog";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";
import { toOptions } from "../_components/options";

export const metadata: Metadata = { title: fr.bo.properties.create };

type Props = { params: Promise<{ agence: string }> };

const EMPTY_DEFAULTS = {
  title: "",
  transaction: "rent" as const,
  typeId: "",
  neighborhoodId: "",
  price: "",
  period: "month" as const,
  description: "",
  advanceMonths: "",
  depositMonths: "",
  featureIds: [],
  landmark: "",
  address: "",
  accessNotes: "",
};

// B-12 : créer un bien en cinq étapes (BO-02).
export default screen(async function NewPropertyPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "property.create")) redirect("/systeme/acces-refuse");

  const [types, neighborhoods, features, settings] = await Promise.all([
    catalogData.listTypes(ctx),
    catalogData.listNeighborhoods(ctx),
    catalogData.listFeatures(ctx),
    platformData.getSettings(ctx),
  ]);
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.properties.form.titleCreate}
        description={ctx.agency.name}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `${base}/biens` },
          { label: fr.bo.properties.create },
        ]}
      />
      <PropertyForm
        agencySlug={ctx.agency.slug}
        mode="create"
        defaults={EMPTY_DEFAULTS}
        types={toOptions(types)}
        neighborhoods={toOptions(neighborhoods)}
        features={toOptions(features)}
        minPhotos={settings.minPhotos}
        canPublish={can(ctx.role, "property.publish")}
        listHref={`${base}/biens`}
      />
    </Stack>
  );
});
