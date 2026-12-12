import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { ContactActions } from "@/components/dia/ContactActions";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { VisitSummary } from "@/components/dia/VisitSummary";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import {
  canAssignVisit,
  canCancelVisit,
  canReadVisit,
  canUpdateVisitStatus,
  crmData,
} from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Block, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.title };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

const ACTIVE = new Set(["assigned", "to_reassign", "confirmed"]);

// B-25 : détail d'une visite ; confirmation et annulation passent par un lien WhatsApp prérempli (NOT-03).
export default screen(async function VisitDetailPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();
  if (!canReadVisit(ctx, visit)) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.visits;
  const pill = fr.labels.visit[visit.status];
  const date = formatDate(visit.startsAt);
  const time = formatTime(visit.startsAt);
  const started = Date.parse(visit.startsAt) <= Date.now();
  const cancelled = visit.status === "cancelled";
  const systemCancelled = cancelled && visit.cancelledBy === "system";
  const reason = visit.cancelReason ? fr.labels.cancelReason[visit.cancelReason] : null;
  const message = ACTIVE.has(visit.status)
    ? text.whatsapp.confirm(
        visit.contactName,
        visit.propertyTitle,
        date,
        time,
        visit.landmark ?? fr.bo.common.emptyValue,
      )
    : cancelled
      ? text.whatsapp.cancel(
          visit.contactName,
          visit.propertyTitle,
          date,
          time,
          reason ?? fr.bo.common.emptyValue,
        )
      : null;
  return (
    <Stack>
      <DetailHeader
        title={visit.propertyTitle || fr.bo.common.emptyValue}
        subtitle={`${visit.propertyReference} · ${visit.propertyNeighborhood}`}
        status={{ tone: pill.tone, label: pill.label }}
        backHref={`${base}/visites`}
        backLabel={text.title}
        actions={
          <>
            {canAssignVisit(ctx, visit) && (
              <ButtonLink href={`${base}/visites/${id}/modifier`} variant="secondary" icon="edit">
                {text.actions.edit}
              </ButtonLink>
            )}
            {canUpdateVisitStatus(ctx, visit) && started && (
              <ButtonLink href={`${base}/visites/${id}/statut`} variant="secondary" icon="check">
                {text.actions.status}
              </ButtonLink>
            )}
            {canCancelVisit(ctx, visit) && (
              <ButtonLink href={`${base}/visites/${id}/annuler`} variant="danger" icon="x">
                {text.actions.cancel}
              </ButtonLink>
            )}
          </>
        }
      />
      {systemCancelled && (
        <Banner tone="negative" title={text.systemCancelled.title}>
          {text.systemCancelled.text}
        </Banner>
      )}
      <VisitSummary
        property={visit.propertyTitle || fr.bo.common.emptyValue}
        district={visit.propertyNeighborhood}
        date={date}
        time={time}
        agent={visit.agentName ?? fr.bo.common.emptyValue}
        reference={visit.propertyReference}
        status={pill.label}
        statusTone={pill.tone}
        labels={text.summary}
      />
      <DescriptionList
        items={[
          { label: text.details.contact, value: visit.contactName },
          {
            label: text.details.phone,
            value: visit.contactPhone ?? undefined,
          },
          {
            label: text.details.createdOn,
            value: `${formatDate(visit.createdAt)} · ${formatTime(visit.createdAt)}`,
          },
          {
            label: text.details.cancelledOn,
            value: visit.cancelledAt
              ? `${formatDate(visit.cancelledAt)} · ${formatTime(visit.cancelledAt)}`
              : undefined,
          },
          { label: text.details.cancelReason, value: reason ?? undefined },
          { label: text.details.cancelNote, value: visit.cancelNote ?? undefined },
        ]}
      />
      {visit.inquiryId && (
        <Block>
          <h2>{text.details.inquiry}</h2>
          <ButtonLink href={`${base}/demandes/${visit.inquiryId}`} variant="ghost" icon="message">
            {fr.bo.inquiries.title}
          </ButtonLink>
        </Block>
      )}
      {message && visit.contactPhone && (
        <Block>
          <h2>{text.whatsapp.title}</h2>
          <p>{text.whatsapp.hint}</p>
          <ContactActions
            phone={visit.contactPhone}
            whatsapp={visit.contactPhone}
            message={message}
          />
        </Block>
      )}
    </Stack>
  );
});
