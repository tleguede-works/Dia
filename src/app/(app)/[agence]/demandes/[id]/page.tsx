import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { ContactActions } from "@/components/dia/ContactActions";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { formatPhone } from "@/lib/format/phone";
import { can } from "@/lib/permissions";
import { crmData, INQUIRY_CONVERTIBLE_STATUSES, INQUIRY_TERMINAL_STATUSES } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Block, Row, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.inquiries.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-21 : détail d'une demande (BO-07, NOT-03).
export default screen(async function InquiryPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const inquiry = await crmData.getInquiry(ctx, id);
  if (!inquiry) notFound();

  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.inquiries.detail;
  const status = fr.labels.inquiry[inquiry.status];
  const canProcess =
    can(ctx.role, "inquiry.process") && !INQUIRY_TERMINAL_STATUSES.has(inquiry.status);
  const canConvert =
    can(ctx.role, "visit.create") && INQUIRY_CONVERTIBLE_STATUSES.has(inquiry.status);

  return (
    <Stack>
      <DetailHeader
        title={inquiry.contactName}
        subtitle={`${fr.labels.kind[inquiry.kind]} · ${inquiry.propertyReference}`}
        status={{ tone: status.tone, label: status.label }}
        backHref={`${base}/demandes`}
        backLabel={text.backToList}
        meta={[{ label: text.received, value: formatDate(inquiry.createdAt) }]}
        actions={
          <Row>
            {canConvert && (
              <ButtonLink href={`${base}/visites/nouvelle?demande=${inquiry.id}`} icon="calendar">
                {text.convert}
              </ButtonLink>
            )}
            {canProcess && (
              <ButtonLink
                href={`${base}/demandes/${inquiry.id}/traiter`}
                variant="secondary"
                icon="edit"
              >
                {text.process}
              </ButtonLink>
            )}
          </Row>
        }
      />
      <Block aria-labelledby="contact">
        <h2 id="contact">{text.contact}</h2>
        <DescriptionList
          items={[
            { label: text.contact, value: inquiry.contactName },
            {
              label: fr.bo.profile.phone,
              value: inquiry.contactPhone
                ? formatPhone(inquiry.contactPhone)
                : fr.bo.common.emptyValue,
            },
          ]}
        />
        <ContactActions
          phone={inquiry.contactPhone ?? undefined}
          whatsapp={inquiry.contactPhone ?? undefined}
          message={text.replyMessage(inquiry.propertyTitle)}
        />
      </Block>
      <Block aria-labelledby="bien">
        <h2 id="bien">{text.property}</h2>
        <p>
          {inquiry.propertyReference} · {inquiry.propertyTitle}
        </p>
        <ButtonLink href={`${base}/biens/${inquiry.propertyId}`} variant="secondary">
          {text.openProperty}
        </ButtonLink>
      </Block>
      <Block aria-labelledby="message">
        <h2 id="message">{text.message}</h2>
        <p>{inquiry.message ?? text.noMessage}</p>
        {inquiry.preferredDate && (
          <DescriptionList
            items={[
              { label: text.preferredDate, value: formatDate(inquiry.preferredDate) },
              {
                label: text.preferredPeriod,
                value: fr.labels.period[inquiry.preferredPeriod ?? "any"],
              },
            ]}
          />
        )}
      </Block>
      {inquiry.refusalReason && (
        <Block aria-labelledby="refus">
          <h2 id="refus">{text.refusalReason}</h2>
          <p>{inquiry.refusalReason}</p>
        </Block>
      )}
      {inquiry.visitId && (
        <Block aria-labelledby="visite">
          <h2 id="visite">{text.visit}</h2>
          <ButtonLink
            href={`${base}/visites/${inquiry.visitId}`}
            variant="secondary"
            icon="calendar"
          >
            {text.openVisit}
          </ButtonLink>
        </Block>
      )}
    </Stack>
  );
});
