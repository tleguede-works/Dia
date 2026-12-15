import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactActions } from "@/components/dia/ContactActions";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { fr } from "@/i18n/fr";
import { formatPhone } from "@/lib/format/phone";
import { getAgencyByHost } from "@/server/public";
import { Page, PageIntro } from "../_components/layout";

type ContactPageProps = { params: Promise<{ site: string }> };

// P-07 : coordonnées de l'agence, appel et WhatsApp en un geste (PUB-11).
async function ContactContent({ params }: ContactPageProps) {
  const { site } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const text = fr.site.contact;
  return (
    <Page>
      <PageIntro>
        <h1>{text.title}</h1>
        <p>{text.text(agency.response_delay_hours)}</p>
      </PageIntro>
      <ContactActions phone={agency.phone_e164} whatsapp={agency.whatsapp_e164} size="lg" />
      <DescriptionList
        columns={2}
        items={[
          { label: text.phone, value: formatPhone(agency.phone_e164) },
          ...(agency.email ? [{ label: text.email, value: agency.email }] : []),
          ...(agency.address ? [{ label: text.address, value: agency.address }] : []),
          ...(agency.opening_hours ? [{ label: text.hours, value: agency.opening_hours }] : []),
        ]}
      />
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
