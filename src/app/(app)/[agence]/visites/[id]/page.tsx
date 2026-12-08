import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { ContactActions } from "@/components/dia/ContactActions";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { fr } from "@/i18n/fr";
import { formatDate, formatTime } from "@/lib/format/dates";
import { formatPhone } from "@/lib/format/phone";
import { can, scopeOf } from "@/lib/permissions";
import { crmData, VISIT_ACTIVE_STATUSES, VISIT_TERMINAL_STATUSES } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Block, Row, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-25 : détail d'une visite (BO-08, NOT-03).
export default screen(async function VisitPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();

  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.visits.detail;
  const status = fr.labels.visit[visit.status];
  const outcomeScope = scopeOf(ctx.role, "visit.update_status");
  const canOutcome =
    outcomeScope !== null &&
    (outcomeScope === "all" || visit.agentId === ctx.memberId) &&
    VISIT_ACTIVE_STATUSES.has(visit.status) &&
    Date.parse(visit.startsAt) <= Date.now();
  const canCancel = can(ctx.role, "visit.cancel") && !VISIT_TERMINAL_STATUSES.has(visit.status);
  const canEdit = can(ctx.role, "visit.assign") && VISIT_ACTIVE_STATUSES.has(visit.status);

  return (
    <Stack>
      <DetailHeader
        title={visit.propertyTitle}
        subtitle={`${visit.propertyReference} · ${visit.contactName}`}
        status={{ tone: status.tone, label: status.label }}
        backHref={`${base}/visites`}
        backLabel={text.backToList}
        meta={[
          { label: fr.bo.common.date, value: formatDate(visit.startsAt) },
          { label: fr.bo.common.date, value: formatTime(visit.startsAt) },
        ]}
        actions={
          <Row>
            {canEdit && (
              <ButtonLink
                href={`${base}/visites/${visit.id}/modifier`}
                variant="secondary"
                icon="edit"
              >
                {text.edit}
              </ButtonLink>
            )}
            {canOutcome && (
              <ButtonLink
                href={`${base}/visites/${visit.id}/resultat`}
                variant="secondary"
                icon="check"
              >
                {text.outcome}
              </ButtonLink>
            )}
            {canCancel && (
              <ButtonLink href={`${base}/visites/${visit.id}/annuler`} variant="danger" icon="x">
                {text.cancel}
              </ButtonLink>
            )}
          </Row>
        }
      />
      {visit.status === "cancelled" && (
        <Banner tone="attention" title={text.cancelReason}>
          <p>{fr.labels.cancelReason[visit.cancelReason ?? "other"]}</p>
          {visit.cancelNote && <p>{visit.cancelNote}</p>}
          <p>{text.systemCancel}</p>
          {visit.contactPhone && (
            <ContactActions
              whatsapp={visit.contactPhone}
              phone={visit.contactPhone}
              message={text.whatsappMessage(visit.propertyTitle, formatDate(visit.startsAt))}
            />
          )}
        </Banner>
      )}
      <Block aria-labelledby="details">
        <h2 id="details">{text.when}</h2>
        <DescriptionList
          items={[
            {
              label: text.when,
              value: `${formatDate(visit.startsAt)} · ${formatTime(visit.startsAt)}`,
            },
            { label: text.property, value: `${visit.propertyReference} · ${visit.propertyTitle}` },
            { label: text.contact, value: visit.contactName },
            {
              label: text.agent,
              value: visit.agentName ?? fr.bo.common.emptyValue,
            },
          ]}
        />
      </Block>
      <Block aria-labelledby="contact">
        <h2 id="contact">{text.contact}</h2>
        <DescriptionList
          items={[
            {
              label: fr.bo.profile.phone,
              value: visit.contactPhone ? formatPhone(visit.contactPhone) : fr.bo.common.emptyValue,
            },
          ]}
        />
        <ContactActions phone={visit.contactPhone ?? undefined} />
      </Block>
      {visit.inquiryId && (
        <Block aria-labelledby="demande">
          <h2 id="demande">{text.inquiry}</h2>
          <ButtonLink
            href={`${base}/demandes/${visit.inquiryId}`}
            variant="secondary"
            icon="message"
          >
            {text.openInquiry}
          </ButtonLink>
        </Block>
      )}
    </Stack>
  );
});
