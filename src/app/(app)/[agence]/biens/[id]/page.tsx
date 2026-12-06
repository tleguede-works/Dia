import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { Motif } from "@/components/dia/Motif";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { formatPrice } from "@/lib/format/currency";
import { can } from "@/lib/permissions";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { archiveProperty, canConfirm, catalogData, publishProperty } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { ConfirmAction } from "../../_components/ConfirmAction";
import { Block, Row, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.title };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-11 : fiche d'un bien, photos d'abord ; les actions interdites au rôle sont masquées (G.2).
export default screen(async function PropertyDetailPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const property = await catalogData.getProperty(ctx, id);
  if (!property) notFound();
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.properties;
  const publishAction = publishProperty.bind(null, ctx.agency.slug, id);
  const archiveAction = archiveProperty.bind(null, ctx.agency.slug, id);
  const isDraft = property.status === "draft";
  const live =
    property.status === PROPERTY_STATUS.published || property.status === PROPERTY_STATUS.reserved;
  const pill = fr.labels.property[property.status];
  return (
    <Stack>
      <DetailHeader
        title={property.title || fr.bo.common.emptyValue}
        subtitle={`${text.reference(property.reference)} · ${property.neighborhoodName}`}
        status={{ tone: pill.tone, label: pill.label }}
        backHref={`${base}/biens`}
        backLabel={text.title}
        actions={
          <Row>
            {can(ctx.role, "property.publish") && isDraft && (
              <ConfirmAction
                label={text.actions.publish}
                variant="primary"
                icon="check"
                title={text.publishSheet.title}
                text={`${text.publishSheet.text} ${text.publishRules}`}
                confirmLabel={text.publishSheet.confirm}
                action={publishAction}
              />
            )}
            {can(ctx.role, "property.update") && (
              <ButtonLink
                href={`${base}/biens/${id}/modifier`}
                variant={isDraft && can(ctx.role, "property.publish") ? "secondary" : "primary"}
                icon="edit"
              >
                {text.actions.edit}
              </ButtonLink>
            )}
            {can(ctx.role, "property.feature") && property.status === PROPERTY_STATUS.published && (
              <ButtonLink
                href={`${base}/biens/${id}/mise-en-avant`}
                variant="secondary"
                icon="heart"
              >
                {text.actions.feature}
              </ButtonLink>
            )}
            {canConfirm(ctx, property) && (
              <ButtonLink href={`${base}/biens/${id}/confirmer`} variant="secondary" icon="clock">
                {text.actions.confirm}
              </ButtonLink>
            )}
            {can(ctx.role, "property.archive") && property.status !== PROPERTY_STATUS.archived && (
              <ConfirmAction
                label={text.actions.archive}
                variant="danger"
                icon="trash"
                title={text.archiveSheet.title}
                text={text.archiveSheet.text}
                confirmLabel={text.archiveSheet.confirm}
                action={archiveAction}
              />
            )}
          </Row>
        }
      />
      {property.isHidden && (
        <Banner tone="negative" title={fr.bo.properties.hidden.title}>
          {fr.bo.properties.hidden.text}
        </Banner>
      )}
      {property.isStale && !property.isHidden && (
        <Banner tone="attention" title={fr.bo.properties.stale.title}>
          {fr.bo.properties.stale.text}
        </Banner>
      )}
      {isDraft && <Banner tone="info">{text.publishRules}</Banner>}
      <Block aria-label={text.photos(property.photoCount)}>
        {property.photoCount === 0 ? (
          <div
            style={{ position: "relative", aspectRatio: "16 / 9", overflow: "hidden" }}
            aria-hidden="true"
          >
            <Motif />
          </div>
        ) : (
          <p>{text.photos(property.photoCount)}</p>
        )}
      </Block>
      <DescriptionList
        items={[
          {
            label: fr.bo.properties.form.transaction,
            value: property.transaction
              ? fr.labels.transaction[property.transaction]
              : fr.bo.common.emptyValue,
          },
          {
            label: fr.bo.properties.form.type,
            value: property.typeName || fr.bo.common.emptyValue,
          },
          {
            label: fr.bo.properties.form.price,
            value: property.price
              ? formatPrice(property.price, property.period ?? "once")
              : fr.bo.common.emptyValue,
          },
          {
            label: fr.bo.properties.form.advance,
            value:
              property.advanceMonths === null
                ? fr.bo.common.emptyValue
                : fr.site.property.months(property.advanceMonths),
          },
          {
            label: fr.bo.properties.form.deposit,
            value:
              property.depositMonths === null
                ? fr.bo.common.emptyValue
                : fr.site.property.months(property.depositMonths),
          },
          { label: text.agent, value: property.agentName ?? text.unassigned },
          {
            label: text.publishedOn,
            value: property.publishedAt
              ? formatDate(property.publishedAt)
              : fr.bo.common.emptyValue,
          },
          {
            label: text.confirmedOn,
            value: property.confirmedAt ? formatDate(property.confirmedAt) : text.neverConfirmed,
          },
        ]}
      />
      {property.description && (
        <Block>
          <h2>{text.form.description}</h2>
          <p>{property.description}</p>
        </Block>
      )}
      {property.exactAddress && (
        <Block>
          <h2>{text.exactAddressTitle}</h2>
          <DescriptionList
            columns={1}
            items={[
              { label: text.form.exactAddress, value: property.exactAddress.address },
              ...(property.exactAddress.accessNotes
                ? [{ label: text.form.accessNotes, value: property.exactAddress.accessNotes }]
                : []),
            ]}
          />
        </Block>
      )}
    </Stack>
  );
});
