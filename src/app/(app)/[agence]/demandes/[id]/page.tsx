import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { ContactActions } from "@/components/dia/ContactActions";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import { can } from "@/lib/permissions";
import { canProcessInquiry, canReadInquiry, crmData, isOpenInquiry } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Block, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.inquiries.title };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-21 : détail d'une demande ; le lien WhatsApp de réponse est prérempli (NOT-03).
export default screen(async function InquiryDetailPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const inquiry = await crmData.getInquiry(ctx, id);
  if (!inquiry) notFound();
  if (!canReadInquiry(ctx, inquiry)) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.inquiries;
  const pill = fr.labels.inquiry[inquiry.status];
  const open = isOpenInquiry(inquiry);
  return (
    <Stack>
      <DetailHeader
        title={inquiry.propertyTitle || fr.bo.common.emptyValue}
        subtitle={`${inquiry.propertyReference} · ${inquiry.propertyNeighborhood}`}
        status={{ tone: pill.tone, label: pill.label }}
        backHref={`${base}/demandes`}
        backLabel={text.title}
        actions={
          open ? (
            <>
              {canProcessInquiry(ctx, inquiry) && (
                <ButtonLink href={`${base}/demandes/${id}/traiter`} icon="check">
                  {text.actions.process}
                </ButtonLink>
              )}
              {can(ctx.role, "visit.create") && (
                <ButtonLink
                  href={`${base}/demandes/${id}/visite`}
                  variant="secondary"
                  icon="calendar"
                >
                  {text.actions.convert}
                </ButtonLink>
              )}
            </>
          ) : inquiry.visitId ? (
            <ButtonLink
              href={`${base}/visites/${inquiry.visitId}`}
              variant="secondary"
              icon="calendar"
            >
              {text.actions.viewVisit}
            </ButtonLink>
          ) : undefined
        }
      />
      <DescriptionList
        items={[
          { label: text.details.kind, value: fr.labels.kind[inquiry.kind] },
          {
            label: text.details.property,
            value: `${inquiry.propertyTitle} (${inquiry.propertyReference})`,
          },
          { label: text.details.neighborhood, value: inquiry.propertyNeighborhood },
          {
            label: text.details.preferredDate,
            value: inquiry.preferredDate ? formatDate(inquiry.preferredDate) : undefined,
          },
          {
            label: text.details.preferredPeriod,
            value: inquiry.preferredPeriod ? fr.labels.period[inquiry.preferredPeriod] : undefined,
          },
          {
            label: text.details.receivedOn,
            value: `${formatDate(inquiry.createdAt)} · ${formatTime(inquiry.createdAt)}`,
          },
          {
            label: text.details.handledOn,
            value: inquiry.handledAt
              ? `${formatDate(inquiry.handledAt)} · ${formatTime(inquiry.handledAt)}`
              : undefined,
          },
          { label: text.details.refusalReason, value: inquiry.refusalReason ?? undefined },
        ]}
      />
      {inquiry.message && (
        <Block>
          <h2>{text.details.message}</h2>
          <p>{inquiry.message}</p>
        </Block>
      )}
      {inquiry.contactPhone && (
        <Block>
          <h2>{text.reply.title}</h2>
          <p>{text.reply.hint}</p>
          <ContactActions
            phone={inquiry.contactPhone}
            whatsapp={inquiry.contactPhone}
            message={text.reply.message(inquiry.contactName, inquiry.propertyTitle)}
          />
        </Block>
      )}
    </Stack>
  );
});
