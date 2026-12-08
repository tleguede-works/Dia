import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { ContactForm, crmData } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.contacts.form.titleEdit };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-32 : modifier un contact (H.5 : le nom ne change que par cet écran).
export default screen(async function EditContactPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "contact.update")) redirect("/systeme/acces-refuse");

  const contact = await crmData.getContact(ctx, id);
  if (!contact) notFound();
  const base = `/${ctx.agency.slug}`;
  if (contact.anonymized) redirect(`${base}/contacts/${contact.id}`);

  return (
    <Stack>
      <PageHeader
        title={fr.bo.contacts.form.titleEdit}
        description={contact.name}
        breadcrumb={[
          { label: fr.bo.contacts.title, href: `${base}/contacts` },
          { label: contact.name, href: `${base}/contacts/${contact.id}` },
          { label: fr.bo.contacts.form.titleEdit },
        ]}
      />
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
    </Stack>
  );
});
