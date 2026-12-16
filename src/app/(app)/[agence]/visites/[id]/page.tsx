import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { ContactActions } from "@/components/dia/ContactActions";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { MediaCell } from "@/components/dia/MediaCell";
import { Panel } from "@/components/dia/Panel";
import { RowList } from "@/components/dia/RowList";
import { fr } from "@/i18n/fr";
import { formatDate, formatDateLong, formatTime } from "@/lib/format/dates";
import { formatPhone } from "@/lib/format/phone";
import { can, scopeOf } from "@/lib/permissions";
import { crmData, VISIT_ACTIVE_STATUSES, VISIT_TERMINAL_STATUSES } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { DetailGrid, DetailMain, DetailSide, Row, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";
import { withThumbs } from "../../_components/with-thumbs";

export const metadata: Metadata = { title: fr.bo.visits.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-25 : détail d'une visite (BO-08, NOT-03).
export default screen(async function VisitPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const visit = await crmData.getVisit(ctx, id);
  if (!visit) notFound();

  const base = `/${ctx.agency.slug}`;
  const [thumb] = (await withThumbs(ctx, [visit])).map((row) => row.thumb);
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
        subtitle={`${formatDateLong(visit.startsAt)} · ${formatTime(visit.startsAt)} · ${visit.propertyReference}`}
        status={{ tone: status.tone, label: status.label }}
        backHref={`${base}/visites`}
        backLabel={text.backToList}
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
      <DetailGrid>
        <DetailSide>
          <Panel id="contact" title={text.contact} icon="user">
            <MediaCell
              person={visit.contactName}
              title={visit.contactName}
              subtitle={
                visit.contactPhone ? formatPhone(visit.contactPhone) : fr.bo.common.emptyValue
              }
              size="md"
            />
            <ContactActions phone={visit.contactPhone ?? undefined} />
          </Panel>
        </DetailSide>
        <DetailMain>
          <Panel id="details" title={fr.bo.panels.visit} icon="calendar">
            <DescriptionList
              variant="tiles"
              items={[
                {
                  label: text.when,
                  value: `${formatDateLong(visit.startsAt)} · ${formatTime(visit.startsAt)}`,
                },
                { label: text.agent, value: visit.agentName ?? fr.bo.common.emptyValue },
              ]}
            />
          </Panel>
          <Panel id="bien" title={text.property} icon="building" flush>
            <RowList
              label={text.property}
              items={[
                {
                  id: visit.propertyId,
                  href: `${base}/biens/${visit.propertyId}`,
                  primary: (
                    <MediaCell
                      photo={thumb}
                      title={visit.propertyTitle}
                      subtitle={visit.propertyReference}
                      size="md"
                    />
                  ),
                  status: <span className="link">{fr.bo.panels.openProperty}</span>,
                },
              ]}
            />
          </Panel>
          {visit.inquiryId && (
            <Panel id="demande" title={text.inquiry} icon="message">
              <div>
                <ButtonLink
                  href={`${base}/demandes/${visit.inquiryId}`}
                  variant="secondary"
                  icon="message"
                >
                  {text.openInquiry}
                </ButtonLink>
              </div>
            </Panel>
          )}
        </DetailMain>
      </DetailGrid>
    </Stack>
  );
});
