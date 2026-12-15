import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { fr } from "@/i18n/fr";
import { siteRoutes } from "@/lib/routes";
import { getAgencyByHost, getProperty } from "@/server/public";
import { Page, PhotoColumn } from "../../../../_components/layout";

type PhotosPageProps = { params: Promise<{ site: string; reference: string; slug: string }> };

// P-04 : toutes les photos du bien, l'une sous l'autre, avec un retour clair vers la fiche (PUB-04).
async function PhotosContent({ params }: PhotosPageProps) {
  const { site, reference } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const property = await getProperty(agency.id, reference);
  if (!property) notFound();
  return (
    <Page>
      <ButtonLink
        href={siteRoutes.property(property.reference, property.slug)}
        variant="secondary"
        icon="arrow-left"
      >
        {fr.site.property.backToProperty}
      </ButtonLink>
      <h1>{fr.site.property.photosTitle(property.title)}</h1>
      {property.photos.length === 0 ? (
        <EmptyState title={fr.site.property.photosEmptyTitle} text={fr.site.property.photosEmpty} />
      ) : (
        <PhotoColumn>
          {property.photos.map((photo, i) => (
            <Image
              key={photo.id}
              src={photo.variants.detail}
              alt={fr.site.property.altPhoto(
                property.type?.name ?? fr.site.property.genericType,
                property.neighborhood?.name ?? "",
                i + 1,
              )}
              width={photo.width}
              height={photo.height}
              loading={i === 0 ? "eager" : "lazy"}
              unoptimized
            />
          ))}
        </PhotoColumn>
      )}
    </Page>
  );
}

export default function PhotosPage(props: PhotosPageProps) {
  return (
    <Suspense fallback={null}>
      <PhotosContent {...props} />
    </Suspense>
  );
}
