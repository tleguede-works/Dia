import type { Metadata } from "next";
import { fr } from "@/i18n/fr";
import { ContactStageForm } from "@/modules/crm";
import { ContactSubHeader, loadContactSubPage } from "../../_components/contact-subpage";
import { Stack } from "../../../_components/layout";
import { FormLayout, personContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.contacts.stage.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-33 : changer l'étape ou ajouter une note (BO-09, F.5).
export default screen(async function ContactStagePage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx, contact, base } = await loadContactSubPage(agence, id, "contact.update");
  const context = [personContext(base, contact.id, contact.name, contact.phone)];

  return (
    <Stack>
      <ContactSubHeader contact={contact} base={base} title={fr.bo.contacts.stage.title} />
      <FormLayout context={context}>
        <ContactStageForm
          agencySlug={ctx.agency.slug}
          contactId={contact.id}
          currentStage={contact.stage}
          backHref={`${base}/contacts/${contact.id}`}
        />
      </FormLayout>
    </Stack>
  );
});
