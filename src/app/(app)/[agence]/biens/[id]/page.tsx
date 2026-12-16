import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { FeatureList } from "@/components/dia/FeatureList";
import { Panel } from "@/components/dia/Panel";
import { PhotoGallery } from "@/components/dia/PhotoGallery";
import { StatCard } from "@/components/dia/StatCard";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { formatPrice } from "@/lib/format/currency";
import { daysSince } from "@/lib/freshness";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { can, scopeOf } from "@/lib/permissions";
import { catalogData, PropertyActions } from "@/modules/catalog";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { DetailGrid, DetailMain, DetailSide, MiniStats, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-11 : fiche d'un bien (BO-03, BO-05, TRA-07).
export default screen(async function PropertyPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const [detail, settings] = await Promise.all([
    catalogData.getProperty(ctx, id),
    platformData.getSettings(ctx),
  ]);
  if (!detail) notFound();
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.properties.detail;
  const status = fr.labels.property[detail.status];

  const missing: string[] = [];
  if (detail.price === null) missing.push(text.missingPrice);
  if (detail.photoCount < settings.minPhotos) {
    missing.push(text.missingPhotos(settings.minPhotos));
  }
  if (!detail.typeName) missing.push(text.missingType);
  if (!detail.neighborhoodName) missing.push(text.missingNeighborhood);

  const confirmScope = scopeOf(ctx.role, "property.confirm");
  const canConfirm =
    confirmScope !== null &&
    (confirmScope === "all" || detail.agentId === ctx.memberId) &&
    (detail.status === PROPERTY_STATUS.published || detail.status === PROPERTY_STATUS.reserved);

  const panels = fr.bo.panels;
  return (
    <Stack>
      <DetailHeader
        title={detail.title}
        lead={
          detail.price === null
            ? fr.property.priceMissing
            : formatPrice(detail.price, detail.period ?? "once")
        }
        status={{ tone: status.tone, label: status.label }}
        subtitle={[detail.reference, detail.typeName, detail.neighborhoodName]
          .filter(Boolean)
          .join(" · ")}
        backHref={`${base}/biens`}
        backLabel={fr.bo.properties.backToList}
        meta={[
          ...(detail.publishedAt
            ? [{ label: text.publishedOn, value: formatDate(detail.publishedAt) }]
            : []),
          ...(detail.confirmedAt
            ? [
                {
                  label: text.confirmedOn,
                  value: `${formatDate(detail.confirmedAt)} · ${text.daysAgo(daysSince(detail.confirmedAt) ?? 0)}`,
                },
              ]
            : []),
          ...(detail.agentName ? [{ label: panels.agent, value: detail.agentName }] : []),
        ]}
      />
      <PhotoGallery photos={detail.photos} total={detail.photoCount} />
      <DetailGrid>
        <DetailSide>
          <Panel id="gerer" title={panels.manage} icon="settings">
            <PropertyActions
              agencySlug={ctx.agency.slug}
              propertyId={detail.id}
              canPublish={can(ctx.role, "property.publish")}
              canArchive={can(ctx.role, "property.archive")}
              canFeature={can(ctx.role, "property.feature")}
              canConfirm={canConfirm}
              canEdit={can(ctx.role, "property.update")}
              isDraft={detail.status === PROPERTY_STATUS.draft}
              isArchived={detail.status === PROPERTY_STATUS.archived}
              missing={missing}
              editHref={`${base}/biens/${detail.id}/modifier`}
              featureHref={`${base}/biens/${detail.id}/mettre-en-avant`}
              confirmHref={`${base}/biens/${detail.id}/confirmer`}
            />
          </Panel>
        </DetailSide>
        <DetailMain>
          <Panel id="performance" title={text.stats} icon="eye">
            <MiniStats>
              <StatCard label={text.views} value={detail.stats.views} icon="eye" />
              <StatCard label={text.inquiries} value={detail.stats.inquiries} icon="message" />
              <StatCard
                label={text.whatsappClicks}
                value={detail.stats.whatsappClicks}
                icon="phone"
              />
            </MiniStats>
          </Panel>
          <Panel id="description" title={text.description} icon="file">
            <p>{detail.description ?? fr.bo.common.emptyValue}</p>
          </Panel>
          <Panel id="conditions" title={text.conditions} icon="card">
            <DescriptionList
              variant="tiles"
              items={[
                {
                  label: text.advance,
                  value:
                    detail.advanceMonths === null
                      ? fr.bo.common.emptyValue
                      : text.months(detail.advanceMonths),
                },
                {
                  label: text.deposit,
                  value:
                    detail.depositMonths === null
                      ? fr.bo.common.emptyValue
                      : text.months(detail.depositMonths),
                },
              ]}
            />
          </Panel>
          <Panel id="emplacement" title={panels.location} icon="pin">
            <DescriptionList
              items={[
                { label: fr.bo.properties.form.neighborhood, value: detail.neighborhoodName },
                {
                  label: fr.bo.properties.form.landmark,
                  value: detail.landmark ?? fr.bo.common.emptyValue,
                },
              ]}
            />
            {detail.exactAddress ? (
              <DescriptionList
                variant="tiles"
                items={[
                  { label: text.address, value: detail.exactAddress.address },
                  {
                    label: text.accessNotes,
                    value: detail.exactAddress.accessNotes ?? fr.bo.common.emptyValue,
                  },
                ]}
              />
            ) : (
              <Banner tone="info">{text.addressHidden}</Banner>
            )}
          </Panel>
          <Panel id="caracteristiques" title={text.features} icon="list">
            {detail.features.length === 0 ? (
              <p>{text.noFeatures}</p>
            ) : (
              <FeatureList
                items={detail.features.map((feature) => ({
                  label: `${feature.name} : ${feature.value}`,
                }))}
              />
            )}
          </Panel>
        </DetailMain>
      </DetailGrid>
    </Stack>
  );
});
