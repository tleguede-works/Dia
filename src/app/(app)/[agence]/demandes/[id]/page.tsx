import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { ContactActions } from "@/components/dia/ContactActions";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { MediaCell } from "@/components/dia/MediaCell";
import { Panel } from "@/components/dia/Panel";
import { RowList } from "@/components/dia/RowList";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { formatPhone } from "@/lib/format/phone";
import { can } from "@/lib/permissions";
import { crmData, INQUIRY_CONVERTIBLE_STATUSES, INQUIRY_TERMINAL_STATUSES } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { DetailGrid, DetailMain, DetailSide, Quote, Row, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";
import { withThumbs } from "../../_components/with-thumbs";

export const metadata: Metadata = { title: fr.bo.inquiries.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-21 : détail d'une demande (BO-07, NOT-03).
export default screen(async function InquiryPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const inquiry = await crmData.getInquiry(ctx, id);
  if (!inquiry) notFound();

  const base = `/${ctx.agency.slug}`;
  const [thumb] = (await withThumbs(ctx, [inquiry])).map((row) => row.thumb);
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
      <DetailGrid>
        <DetailSide>
          <Panel id="contact" title={text.contact} icon="user">
            <MediaCell
              person={inquiry.contactName}
              title={inquiry.contactName}
              subtitle={
                inquiry.contactPhone ? formatPhone(inquiry.contactPhone) : fr.bo.common.emptyValue
              }
              size="md"
            />
            <ContactActions
              phone={inquiry.contactPhone ?? undefined}
              whatsapp={inquiry.contactPhone ?? undefined}
              message={text.replyMessage(inquiry.propertyTitle)}
            />
          </Panel>
        </DetailSide>
        <DetailMain>
          <Panel id="message" title={text.message} icon="message">
            <Quote>{inquiry.message ?? text.noMessage}</Quote>
            {inquiry.preferredDate && (
              <DescriptionList
                variant="tiles"
                items={[
                  { label: text.preferredDate, value: formatDate(inquiry.preferredDate) },
                  {
                    label: text.preferredPeriod,
                    value: fr.labels.period[inquiry.preferredPeriod ?? "any"],
                  },
                ]}
              />
            )}
          </Panel>
          <Panel id="bien" title={text.property} icon="building" flush>
            <RowList
              label={text.property}
              items={[
                {
                  id: inquiry.propertyId,
                  href: `${base}/biens/${inquiry.propertyId}`,
                  primary: (
                    <MediaCell
                      photo={thumb}
                      title={inquiry.propertyTitle}
                      subtitle={inquiry.propertyReference}
                      size="md"
                    />
                  ),
                  status: <span className="link">{text.openProperty}</span>,
                },
              ]}
            />
          </Panel>
          {inquiry.refusalReason && (
            <Panel id="refus" title={text.refusalReason} icon="x">
              <p>{inquiry.refusalReason}</p>
            </Panel>
          )}
          {inquiry.visitId && (
            <Panel id="visite" title={text.visit} icon="calendar">
              <div>
                <ButtonLink
                  href={`${base}/visites/${inquiry.visitId}`}
                  variant="secondary"
                  icon="calendar"
                >
                  {text.openVisit}
                </ButtonLink>
              </div>
            </Panel>
          )}
        </DetailMain>
      </DetailGrid>
    </Stack>
  );
});
