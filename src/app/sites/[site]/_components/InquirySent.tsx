import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { fr } from "@/i18n/fr";
import { siteRoutes } from "@/lib/routes";
import { whatsappUrl } from "@/lib/whatsapp";
import { getAgencyByHost } from "@/server/public";
import { Actions, HelpBlock, Page } from "./layout";

export type InquirySentProps = {
  kind: "information" | "visit_request";
  params: Promise<{ site: string }>;
};

/** P-06 et P-11 : confirmation, avec le délai de réponse de l'agence (`response_delay_hours`). */
export async function InquirySent({ kind, params }: InquirySentProps) {
  const { site } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const sent = fr.site.inquiry.sent;
  return (
    <Page>
      <EmptyState
        variant="discs"
        level={1}
        title={kind === "visit_request" ? sent.visitTitle : sent.questionTitle}
        text={sent.text(agency.response_delay_hours)}
        action={<ButtonLink href={siteRoutes.search()}>{sent.back}</ButtonLink>}
      />
      {(agency.whatsapp_e164 || agency.phone_e164) && (
        <HelpBlock>
          <p>{fr.site.inquiry.directTitle}</p>
          <Actions>
            {agency.whatsapp_e164 && (
              <ButtonLink
                href={whatsappUrl(agency.whatsapp_e164, sent.followUp)}
                variant="secondary"
                icon="message"
                target="_blank"
                rel="noopener noreferrer"
              >
                {fr.contact.whatsapp}
              </ButtonLink>
            )}
            {agency.phone_e164 && (
              <ButtonLink href={`tel:${agency.phone_e164}`} variant="secondary" icon="phone">
                {fr.contact.call}
              </ButtonLink>
            )}
          </Actions>
        </HelpBlock>
      )}
    </Page>
  );
}
