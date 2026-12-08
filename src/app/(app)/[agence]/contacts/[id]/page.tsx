import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { Timeline } from "@/components/dia/Timeline";
import { fr } from "@/i18n/fr";
import { formatDate } from "@/lib/format/dates";
import { formatPhone } from "@/lib/format/phone";
import { can } from "@/lib/permissions";
import { crmData } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Block, Row, Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.contacts.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-31 : fiche contact et historique (BO-09, VIS-06).
export default screen(async function ContactPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const contact = await crmData.getContact(ctx, id);
  if (!contact) notFound();

  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.contacts.detail;
  const stage = fr.labels.stage[contact.stage];
  const canEdit = can(ctx.role, "contact.update") && !contact.anonymized;
  const canAnonymize = can(ctx.role, "contact.delete") && !contact.anonymized;

  return (
    <Stack>
      <DetailHeader
        title={contact.anonymized ? text.anonymized : contact.name}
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
      {!contact.anonymized && (
        <Block aria-labelledby="coordonnees">
          <h2 id="coordonnees">{text.consent}</h2>
          <DescriptionList
            items={[
              { label: fr.bo.profile.email, value: contact.email ?? fr.bo.common.emptyValue },
              {
                label: text.consentAt,
                value: contact.consentAt ? formatDate(contact.consentAt) : fr.bo.common.emptyValue,
              },
              {
                label: text.consent,
                value: contact.consentSource
                  ? fr.labels.consent[contact.consentSource]
                  : fr.bo.common.emptyValue,
              },
            ]}
          />
        </Block>
      )}
      <Block aria-labelledby="demandes">
        <h2 id="demandes">{text.inquiries}</h2>
        {contact.inquiries.length === 0 ? (
          <p>{text.noInquiries}</p>
        ) : (
          <ul>
            {contact.inquiries.map((inquiry) => (
              <li key={inquiry.id}>
                <Link href={`${base}/demandes/${inquiry.id}`}>
                  {formatDate(inquiry.createdAt)} · {inquiry.propertyTitle}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Block>
      <Block aria-labelledby="visites">
        <h2 id="visites">{text.visits}</h2>
        {contact.visits.length === 0 ? (
          <p>{text.noVisits}</p>
        ) : (
          <ul>
            {contact.visits.map((visit) => (
              <li key={visit.id}>
                <Link href={`${base}/visites/${visit.id}`}>
                  {formatDate(visit.startsAt)} · {visit.propertyTitle}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Block>
      <Block aria-labelledby="historique">
        <h2 id="historique">{text.events}</h2>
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
      </Block>
    </Stack>
  );
});
