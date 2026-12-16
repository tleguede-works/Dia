import type { Metadata } from "next";
import { fr } from "@/i18n/fr";
import { ContactForm } from "@/modules/crm";
import { ContactSubHeader, loadContactSubPage } from "../../_components/contact-subpage";
import { Stack } from "../../../_components/layout";
import { FormLayout, personContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.contacts.form.titleEdit };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-32 : modifier un contact (H.5 : le nom ne change que par cet écran).
export default screen(async function EditContactPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx, contact, base } = await loadContactSubPage(agence, id, "contact.update");
  const context = [personContext(base, contact.id, contact.name, contact.phone)];

  return (
    <Stack>
      <ContactSubHeader contact={contact} base={base} title={fr.bo.contacts.form.titleEdit} />
      <FormLayout context={context}>
        <ContactForm
          agencySlug={ctx.agency.slug}
          mode="edit"
          contactId={contact.id}
          defaults={{
            name: contact.name,
            phone: contact.phone ?? "",
            email: contact.email ?? "",
          }}
          contactsBase={`${base}/contacts`}
          backHref={`${base}/contacts/${contact.id}`}
        />
      </FormLayout>
    </Stack>
  );
});
