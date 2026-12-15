import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import Image from "next/image";
import { ContactActions } from "@/components/dia/ContactActions";
import { Icon } from "@/components/dia/Icon";
import { InquiryForm, VISIT_HORIZON_DAYS } from "@/modules/crm";
import { fr } from "@/i18n/fr";
import { formatPrice } from "@/lib/format/currency";
import { addDays, todayIn } from "@/lib/format/dates";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { siteRoutes } from "@/lib/routes";
import { getAgencyByHost, getProperty } from "@/server/public";
import {
  AsideBlock,
  FormBlock,
  FormNote,
  Page,
  PageIntro,
  PriceText,
  Reassurance,
  SideCard,
  SplitLayout,
  TrustText,
} from "./layout";

const SUMMARY_PHOTO_WIDTH_PX = 480;
const CHECK_ICON_PX = 18;

export type InquiryPageProps = {
  kind: "information" | "visit_request";
  params: Promise<{ site: string; reference: string; slug: string }>;
};

/** P-05 (question) et P-10 (visite sans compte) : le formulaire et le bien concerné côte à côte. */
export async function InquiryPage({ kind, params }: InquiryPageProps) {
  // « Aujourd'hui » dépend de l'heure : rendu à la requête, jamais préparé au build.
  await connection();
  const { site, reference } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const property = await getProperty(agency.id, reference);
  if (!property) notFound();
  const visit = kind === "visit_request";
  // La visite n'existe qu'en mode « sur demande » et pour un bien non réservé (PUB-13, VIS-10).
  if (
    visit &&
    (agency.visit_booking_mode !== "on_request" || property.status !== PROPERTY_STATUS.published)
  ) {
    redirect(siteRoutes.question(property.reference, property.slug));
  }
  const today = todayIn(agency.timezone);
  const details = [property.type?.name, property.neighborhood?.name, property.city?.name]
    .filter(Boolean)
    .join(" · ");
  return (
    <Page>
      <SplitLayout>
        <FormBlock>
          <PageIntro>
            <h1>{visit ? fr.site.inquiry.visitTitle : fr.site.inquiry.questionTitle}</h1>
            <p>{fr.site.inquiry.about(property.title, property.reference)}</p>
            <Reassurance>
              <li>
                <Icon name="check" size={CHECK_ICON_PX} />
                {fr.site.inquiry.responseTime(agency.response_delay_hours)}
              </li>
              {visit && (
                <li>
                  <Icon name="check" size={CHECK_ICON_PX} />
                  {fr.site.inquiry.freeVisit}
                </li>
              )}
            </Reassurance>
          </PageIntro>
          <FormNote>{fr.site.inquiry.requiredHint}</FormNote>
          <InquiryForm
            kind={kind}
            reference={property.reference}
            privacyHref={siteRoutes.legal("privacy")}
            today={today}
            lastDay={addDays(today, VISIT_HORIZON_DAYS)}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          />
        </FormBlock>
        <SideCard aria-label={property.title}>
          {property.cover && (
            <div className="photo">
              <Image
                src={property.cover.variants.list}
                alt={fr.site.property.altPhoto(
                  property.type?.name ?? fr.site.property.genericType,
                  property.neighborhood?.name ?? "",
                  1,
                )}
                width={SUMMARY_PHOTO_WIDTH_PX}
                height={(SUMMARY_PHOTO_WIDTH_PX * 10) / 16}
                unoptimized
              />
            </div>
          )}
          <div className="body">
            <h2>{property.title}</h2>
            {details && <p className="meta">{details}</p>}
            <p className="meta">{fr.site.property.reference(property.reference)}</p>
            {property.price !== null && (
              <PriceText>{formatPrice(property.price, property.period ?? "once")}</PriceText>
            )}
            <AsideBlock>
              <strong>{agency.name}</strong>
              <ContactActions
                phone={agency.phone_e164}
                whatsapp={agency.whatsapp_e164}
                message={fr.site.property.whatsappMessage(property.reference, property.title)}
                size="sm"
                emphasis="secondary"
              />
            </AsideBlock>
            <TrustText>{fr.site.property.trust}</TrustText>
          </div>
        </SideCard>
      </SplitLayout>
    </Page>
  );
}
