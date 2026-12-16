import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { MediaCell } from "@/components/dia/MediaCell";
import { Panel } from "@/components/dia/Panel";
import { RowList } from "@/components/dia/RowList";
import { Timeline } from "@/components/dia/Timeline";
import { fr } from "@/i18n/fr";
import { formatDate, formatDayMonth, formatTime } from "@/lib/format/dates";
import { formatPhone } from "@/lib/format/phone";
import { can } from "@/lib/permissions";
import { crmData } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { DetailGrid, DetailMain, DetailSide, Row, Stack } from "../../_components/layout";
import { Pill } from "../../_components/pills";
import { screen } from "../../_components/screen";
import { withThumbs } from "../../_components/with-thumbs";

export const metadata: Metadata = { title: fr.bo.contacts.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-31 : fiche contact et historique (BO-09, VIS-06).
export default screen(async function ContactPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const contact = await crmData.getContact(ctx, id);
  if (!contact) notFound();

  const base = `/${ctx.agency.slug}`;
  const [inquiries, visits] = await Promise.all([
    withThumbs(ctx, contact.inquiries),
    withThumbs(ctx, contact.visits),
  ]);
  const text = fr.bo.contacts.detail;
  const stage = fr.labels.stage[contact.stage];
  const canEdit = can(ctx.role, "contact.update") && !contact.anonymized;
  const canAnonymize = can(ctx.role, "contact.delete") && !contact.anonymized;

  return (
    <Stack>
      <DetailHeader
        title={contact.anonymized ? text.anonymized : contact.name}
        person={contact.anonymized ? undefined : contact.name}
        subtitle={
          contact.anonymized ? undefined : contact.phone ? formatPhone(contact.phone) : undefined
        }
        status={{ tone: stage.tone, label: stage.label }}
        backHref={`${base}/contacts`}
        backLabel={text.backToList}
        meta={[{ label: text.created, value: formatDate(contact.createdAt) }]}
        actions={
          <Row>
            {canEdit && (
              <ButtonLink
                href={`${base}/contacts/${contact.id}/modifier`}
                variant="secondary"
                icon="edit"
              >
                {text.edit}
              </ButtonLink>
            )}
            {canEdit && (
              <ButtonLink
                href={`${base}/contacts/${contact.id}/etape`}
                variant="secondary"
                icon="sliders"
              >
                {text.stage}
              </ButtonLink>
            )}
            {canAnonymize && (
              <ButtonLink
                href={`${base}/contacts/${contact.id}/anonymiser`}
                variant="danger"
                icon="trash"
              >
                {text.anonymize}
              </ButtonLink>
            )}
          </Row>
        }
      />
      {contact.anonymized && (
        <Banner tone="info" title={text.anonymized}>
          {text.anonymizedText}
        </Banner>
      )}
      <DetailGrid>
        <DetailSide>
          {!contact.anonymized && (
            <Panel id="coordonnees" title={text.consent} icon="lock">
              <DescriptionList
                columns={1}
                items={[
                  {
                    label: fr.bo.profile.phone,
                    value: contact.phone ? formatPhone(contact.phone) : fr.bo.common.emptyValue,
                  },
                  { label: fr.bo.profile.email, value: contact.email ?? fr.bo.common.emptyValue },
                  {
                    label: text.consentAt,
                    value: contact.consentAt
                      ? formatDate(contact.consentAt)
                      : fr.bo.common.emptyValue,
                  },
                  {
                    label: text.consent,
                    value: contact.consentSource
                      ? fr.labels.consent[contact.consentSource]
                      : fr.bo.common.emptyValue,
                  },
                ]}
              />
            </Panel>
          )}
        </DetailSide>
        <DetailMain>
          <Panel id="demandes" title={text.inquiries} icon="message" flush={inquiries.length > 0}>
            {inquiries.length === 0 ? (
              <p>{text.noInquiries}</p>
            ) : (
              <RowList
                label={text.inquiries}
                items={inquiries.map((inquiry) => ({
                  id: inquiry.id,
                  href: `${base}/demandes/${inquiry.id}`,
                  primary: (
                    <MediaCell
                      photo={inquiry.thumb}
                      title={inquiry.propertyTitle}
                      subtitle={`${fr.labels.kind[inquiry.kind]} · ${formatDate(inquiry.createdAt)}`}
                      size="md"
                    />
                  ),
                  status: <Pill group="inquiry" value={inquiry.status} />,
                }))}
              />
            )}
          </Panel>
          <Panel id="visites" title={text.visits} icon="calendar" flush={visits.length > 0}>
            {visits.length === 0 ? (
              <p>{text.noVisits}</p>
            ) : (
              <RowList
                label={text.visits}
                items={visits.map((visit) => ({
                  id: visit.id,
                  href: `${base}/visites/${visit.id}`,
                  date: { ...formatDayMonth(visit.startsAt), time: formatTime(visit.startsAt) },
                  primary: (
                    <MediaCell
                      photo={visit.thumb}
                      title={visit.propertyTitle}
                      subtitle={visit.propertyReference}
                    />
                  ),
                  status: <Pill group="visit" value={visit.status} />,
                }))}
              />
            )}
          </Panel>
          <Panel id="historique" title={text.events} icon="clock">
            {contact.events.length === 0 ? (
              <p>{text.noEvents}</p>
            ) : (
              <Timeline
                items={contact.events.map((event) => ({
                  title: fr.labels.contactEvent[event.type],
                  time: formatDate(event.at),
                  text: event.text || undefined,
                }))}
              />
            )}
          </Panel>
        </DetailMain>
      </DetailGrid>
    </Stack>
  );
});
