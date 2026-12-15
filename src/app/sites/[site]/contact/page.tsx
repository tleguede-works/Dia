import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fr } from "@/i18n/fr";
import { formatPhone } from "@/lib/format/phone";
import { whatsappUrl } from "@/lib/whatsapp";
import { getAgencyByHost } from "@/server/public";
import { AgencyContact } from "../_components/AgencyContact";
import {
  ContactChannels,
  ContactLayout,
  ContactOffice,
  type ContactChannel,
} from "../_components/ContactChannels";
import { Page, PageIntro } from "../_components/layout";

type ContactPageProps = { params: Promise<{ site: string }> };

// P-07 : coordonnées de l'agence, appel et WhatsApp en un geste (PUB-11).
async function ContactContent({ params }: ContactPageProps) {
  const { site } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const text = fr.site.contact;
  const channels: ContactChannel[] = [
    {
      id: "whatsapp",
      icon: "message",
      title: text.whatsapp,
      value: formatPhone(agency.whatsapp_e164),
      hint: text.whatsappHint(agency.response_delay_hours),
      href: whatsappUrl(agency.whatsapp_e164),
      external: true,
    },
    {
      id: "phone",
      icon: "phone",
      title: text.phone,
      value: formatPhone(agency.phone_e164),
      hint: text.phoneHint,
      href: `tel:${agency.phone_e164}`,
    },
    ...(agency.email
      ? [
          {
            id: "email",
            icon: "file" as const,
            title: text.email,
            value: agency.email,
            hint: text.emailHint,
            href: `mailto:${agency.email}`,
          },
        ]
      : []),
  ];
  return (
    <Page>
      <PageIntro>
        <h1>{text.title}</h1>
        <p>{text.text(agency.response_delay_hours)}</p>
      </PageIntro>
      <ContactLayout>
        <ContactChannels title={text.channels} channels={channels} />
        <ContactOffice title={text.office} note={text.trust}>
          <AgencyContact agency={agency} fields={["address", "hours"]} />
        </ContactOffice>
      </ContactLayout>
    </Page>
  );
}

export default function ContactPage(props: ContactPageProps) {
  return (
    <Suspense fallback={null}>
      <ContactContent {...props} />
    </Suspense>
  );
}
