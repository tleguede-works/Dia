import type { Metadata } from "next";
import { fr } from "@/i18n/fr";
import { AnonymizeContactForm } from "@/modules/crm";
import { ContactSubHeader, loadContactSubPage } from "../../_components/contact-subpage";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.contacts.anonymize.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-66 : anonymiser un contact, confirmation exigée (H.5, BO-20).
export default screen(async function AnonymizeContactPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx, contact, base } = await loadContactSubPage(agence, id, "contact.delete");

  return (
    <Stack>
      <ContactSubHeader contact={contact} base={base} title={fr.bo.contacts.anonymize.title} />
      <AnonymizeContactForm
        agencySlug={ctx.agency.slug}
        contactId={contact.id}
        backHref={`${base}/contacts/${contact.id}`}
        listHref={`${base}/contacts`}
      />
    </Stack>
  );
});
