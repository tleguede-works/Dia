import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { catalogData, PropertyForm } from "@/modules/catalog";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { FormLayout, propertyContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";
import { toOptions } from "../../_components/options";

export const metadata: Metadata = { title: fr.bo.properties.editTitle };

type Props = { params: Promise<{ agence: string; id: string }> };

const monthsText = (value: number | null) => (value === null ? "" : String(value));

// B-13 : modifier un bien dans l'assistant (BO-02, VIS-02).
export default screen(async function EditPropertyPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "property.update")) redirect("/systeme/acces-refuse");

  const [detail, types, neighborhoods, features, settings] = await Promise.all([
    catalogData.getProperty(ctx, id),
    catalogData.listTypes(ctx),
    catalogData.listNeighborhoods(ctx),
    catalogData.listFeatures(ctx),
    platformData.getSettings(ctx),
  ]);
  if (!detail) notFound();
  const base = `/${ctx.agency.slug}`;
  const context = await propertyContext(ctx, base, detail);

  return (
    <Stack>
      <PageHeader
        title={fr.bo.properties.form.titleEdit}
        description={detail.title}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `${base}/biens` },
          { label: detail.reference, href: `${base}/biens/${detail.id}` },
          { label: fr.bo.properties.detail.edit },
        ]}
      />
      <FormLayout context={context}>
        <PropertyForm
          agencySlug={ctx.agency.slug}
          mode="edit"
          propertyId={detail.id}
          defaults={{
            title: detail.title,
            transaction: detail.transaction ?? "rent",
            typeId: detail.typeId,
            neighborhoodId: detail.neighborhoodId,
            price: detail.price === null ? "" : String(detail.price),
            period: detail.period ?? "month",
            description: detail.description ?? "",
            advanceMonths: monthsText(detail.advanceMonths),
            depositMonths: monthsText(detail.depositMonths),
            featureIds: detail.featureIds,
            landmark: detail.landmark ?? "",
            address: detail.exactAddress?.address ?? "",
            accessNotes: detail.exactAddress?.accessNotes ?? "",
          }}
          types={toOptions(types)}
          neighborhoods={toOptions(neighborhoods)}
          features={toOptions(features)}
          minPhotos={settings.minPhotos}
          canPublish={can(ctx.role, "property.publish")}
          requireMinPhotos={
            detail.status === PROPERTY_STATUS.published ||
            detail.status === PROPERTY_STATUS.reserved
          }
          initialPhotoCount={detail.photoCount}
          listHref={`${base}/biens`}
          backHref={`${base}/biens/${detail.id}`}
          backLabel={fr.bo.properties.backToProperty}
        />
      </FormLayout>
    </Stack>
  );
});
