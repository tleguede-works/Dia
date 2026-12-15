import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ButtonLink } from "@/components/dia/Button";
import { InquiryForm, VISIT_HORIZON_DAYS } from "@/modules/crm";
import { fr } from "@/i18n/fr";
import { addDays, todayIn } from "@/lib/format/dates";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { siteRoutes } from "@/lib/routes";
import { whatsappUrl } from "@/lib/whatsapp";
import { getAgencyByHost, getProperty } from "@/server/public";
import { FormNote, HelpBlock, Page } from "./layout";

export type InquiryPageProps = {
  kind: "information" | "visit_request";
  params: Promise<{ site: string; reference: string; slug: string }>;
};

/** P-05 (question) et P-10 (visite sans compte) : l'écran résume le bien puis montre le formulaire. */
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
  return (
    <Page>
      <h1>{visit ? fr.site.inquiry.visitTitle : fr.site.inquiry.questionTitle}</h1>
      <p>{fr.site.inquiry.about(property.title, property.reference)}</p>
      <p>{fr.site.inquiry.responseTime(agency.response_delay_hours)}</p>
      {visit && <p>{fr.site.inquiry.freeVisit}</p>}
      <FormNote>{fr.site.inquiry.requiredHint}</FormNote>
      <InquiryForm
        kind={kind}
        reference={property.reference}
        privacyHref={siteRoutes.legal("privacy")}
        today={today}
        lastDay={addDays(today, VISIT_HORIZON_DAYS)}
        turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
      />
      {agency.whatsapp_e164 && (
        <HelpBlock>
          <p>{fr.site.inquiry.directTitle}</p>
          <ButtonLink
            href={whatsappUrl(
              agency.whatsapp_e164,
              fr.site.property.whatsappMessage(property.reference, property.title),
            )}
            variant="secondary"
            size="sm"
            icon="message"
            target="_blank"
            rel="noopener noreferrer"
          >
            {fr.contact.whatsapp}
          </ButtonLink>
        </HelpBlock>
      )}
    </Page>
  );
}
