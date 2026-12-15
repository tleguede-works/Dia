import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { ButtonLink } from "@/components/dia/Button";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { FeatureList } from "@/components/dia/FeatureList";
import { StatusPill } from "@/components/dia/StatusPill";
import { fr } from "@/i18n/fr";
import { formatFcfa, formatPrice } from "@/lib/format/currency";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { commissionLabel, featureLabel } from "@/lib/property-text";
import { siteRoutes } from "@/lib/routes";
import {
  getAgencyByHost,
  getProperty,
  getSimilarProperties,
  type Agency,
  type PropertyDetail,
} from "@/server/public";
import { Actions, Page, PriceText, Section } from "../../../_components/layout";
import { PropertyContact } from "../../../_components/PropertyContact";
import { PropertyGrid } from "../../../_components/PropertyGrid";
import { PropertyPhotos } from "../../../_components/PropertyPhotos";
import { TrackView } from "../../../_components/TrackView";

type PropertyPageProps = { params: Promise<{ site: string; reference: string; slug: string }> };

async function load(params: PropertyPageProps["params"]) {
  const { site, reference } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  // Un bien masqué, archivé, loué ou vendu donne E-01, comme une adresse inconnue (H.9).
  const property = await getProperty(agency.id, reference);
  if (!property) notFound();
  return { agency, property };
}

export async function generateMetadata({ params }: PropertyPageProps): Promise<Metadata> {
  const { agency, property } = await load(params);
  const price =
    property.price === null ? undefined : formatPrice(property.price, property.period ?? "once");
  return {
    title: `${property.title} · ${agency.name}`,
    description: [property.type?.name, property.neighborhood?.name, price]
      .filter(Boolean)
      .join(", "),
    openGraph: property.cover
      ? { images: [{ url: property.cover.variants.og, width: 1200, height: 630 }] }
      : undefined,
  };
}

function conditions(property: PropertyDetail) {
  const text = fr.site.property;
  const rent = property.transaction === "rent";
  return [
    ...(rent && property.advance_months !== null
      ? [{ label: text.advance, value: text.months(property.advance_months) }]
      : []),
    ...(rent && property.deposit_months !== null
      ? [{ label: text.deposit, value: text.months(property.deposit_months) }]
      : []),
    {
      label: text.agencyFees,
      value: commissionLabel(property.commission_kind, property.commission_value),
    },
    {
      label: text.visitFee,
      value: property.visit_fee ? formatFcfa(property.visit_fee) : text.freeVisit,
    },
  ];
}

function mainAction(agency: Agency, property: PropertyDetail) {
  const { reference, slug } = property;
  // PUB-13 : l'action dépend du mode de visite ; un bien réservé n'a pas d'action de visite.
  const canVisit =
    agency.visit_booking_mode === "on_request" && property.status === PROPERTY_STATUS.published;
  return canVisit ? (
    <>
      <ButtonLink href={siteRoutes.visit(reference, slug)}>
        {fr.site.property.requestVisit}
      </ButtonLink>
      <ButtonLink href={siteRoutes.question(reference, slug)} variant="secondary">
        {fr.site.property.askQuestion}
      </ButtonLink>
    </>
  ) : (
    <ButtonLink href={siteRoutes.question(reference, slug)}>
      {fr.site.property.askQuestion}
    </ButtonLink>
  );
}

async function Similar({ agencyId, propertyId }: { agencyId: string; propertyId: string }) {
  const similar = await getSimilarProperties(agencyId, propertyId);
  if (similar.length === 0) return null;
  return (
    <Section id="similaires" title={fr.site.property.similar}>
      <PropertyGrid items={similar} />
    </Section>
  );
}

async function PropertyContent({ params }: PropertyPageProps) {
  const { agency, property } = await load(params);
  // H.10 : un slug différent redirige vers le bon.
  if ((await params).slug !== property.slug) {
    permanentRedirect(siteRoutes.property(property.reference, property.slug));
  }
  const photos = property.photos.map((photo, i) => ({
    src: photo.variants.detail,
    alt: fr.site.property.altPhoto(
      property.type?.name ?? "Bien",
      property.neighborhood?.name ?? "",
      i + 1,
    ),
  }));
  return (
    <Page>
      <PropertyPhotos
        photos={photos}
        total={property.photo_count}
        galleryHref={siteRoutes.gallery(property.reference, property.slug)}
      />
      <h1>{property.title}</h1>
      <p>
        {[property.neighborhood?.name, property.city?.name].filter(Boolean).join(", ")}
        {" · "}
        {fr.site.property.reference(property.reference)}
      </p>
      {property.price !== null && (
        <PriceText>{formatPrice(property.price, property.period ?? "once")}</PriceText>
      )}
      {property.status === PROPERTY_STATUS.reserved && (
        <>
          <StatusPill tone="attention">{fr.site.property.reserved}</StatusPill>
          <p>{fr.site.property.reservedHint}</p>
        </>
      )}
      {property.is_stale && property.status !== PROPERTY_STATUS.reserved && (
        <>
          <StatusPill tone="attention">{fr.site.property.stale}</StatusPill>
          <p>{fr.site.property.staleHint}</p>
        </>
      )}
      <Section id="conditions" title={fr.site.property.conditions}>
        <DescriptionList items={conditions(property)} />
        <p>{fr.site.property.trust}</p>
      </Section>
      {property.description && (
        <Section id="description" title={fr.site.property.description}>
          <p>{property.description}</p>
        </Section>
      )}
      {property.landmark_text && <p>{fr.site.property.landmark(property.landmark_text)}</p>}
      {property.features.length > 0 && (
        <Section id="caracteristiques" title={fr.site.property.features}>
          <FeatureList
            items={property.features.map((feature) => ({
              label: featureLabel(feature),
            }))}
          />
        </Section>
      )}
      <Actions>{mainAction(agency, property)}</Actions>
      <p>{fr.site.property.responseTime(agency.response_delay_hours)}</p>
      <PropertyContact
        phone={agency.phone_e164}
        whatsapp={agency.whatsapp_e164}
        message={fr.site.property.whatsappMessage(property.reference, property.title)}
        reference={property.reference}
      />
      <TrackView reference={property.reference} />
      <Suspense fallback={null}>
        <Similar agencyId={agency.id} propertyId={property.id} />
      </Suspense>
    </Page>
  );
}

export default function PropertyPage(props: PropertyPageProps) {
  return (
    <Suspense fallback={null}>
      <PropertyContent {...props} />
    </Suspense>
  );
}
