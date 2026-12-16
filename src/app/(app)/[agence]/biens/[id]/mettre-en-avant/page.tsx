import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { addDays, formatDate, todayIn } from "@/lib/format/dates";
import { can } from "@/lib/permissions";
import { catalogData, FeaturePropertyForm } from "@/modules/catalog";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { FormLayout, propertyContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.feature.title };

type Props = { params: Promise<{ agence: string; id: string }> };

const DEFAULT_FEATURE_DAYS = 30;

// B-14 : mettre un bien en avant jusqu'à une date (BO-04, H.6).
export default screen(async function FeaturePropertyPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "property.feature")) redirect("/systeme/acces-refuse");

  const [detail, settings, counts] = await Promise.all([
    catalogData.getProperty(ctx, id),
    platformData.getSettings(ctx),
    catalogData.getCounts(ctx),
  ]);
  if (!detail) notFound();
  const base = `/${ctx.agency.slug}`;
  const context = await propertyContext(ctx, base, detail);
  const today = todayIn(settings.timezone);
  const limitReached = !detail.isFeatured && counts.featured >= settings.maxFeatured;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.properties.feature.title}
        description={detail.title}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `${base}/biens` },
          { label: detail.reference, href: `${base}/biens/${detail.id}` },
          { label: fr.bo.properties.detail.feature },
        ]}
      />
      {detail.featuredUntil && (
        <Banner tone="info">
          {fr.bo.properties.detail.featuredUntil} {formatDate(detail.featuredUntil)}
        </Banner>
      )}
      {limitReached && (
        <Banner tone="attention">{fr.bo.properties.feature.limit(settings.maxFeatured)}</Banner>
      )}
      <FormLayout context={context}>
        <FeaturePropertyForm
          agencySlug={ctx.agency.slug}
          propertyId={detail.id}
          today={today}
          defaultUntil={detail.featuredUntil ?? addDays(today, DEFAULT_FEATURE_DAYS)}
        />
      </FormLayout>
    </Stack>
  );
});
