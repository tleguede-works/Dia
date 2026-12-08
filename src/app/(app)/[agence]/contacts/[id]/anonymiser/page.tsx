import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { AnonymizeContactForm, crmData } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.contacts.anonymize.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-66 : anonymiser un contact, confirmation exigée (H.5, BO-20).
export default screen(async function AnonymizeContactPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "contact.delete")) redirect("/systeme/acces-refuse");

  const contact = await crmData.getContact(ctx, id);
  if (!contact) notFound();
  const base = `/${ctx.agency.slug}`;
  if (contact.anonymized) redirect(`${base}/contacts/${contact.id}`);

  return (
    <Stack>
      <PageHeader
        title={fr.bo.contacts.anonymize.title}
        description={contact.name}
        breadcrumb={[
          { label: fr.bo.contacts.title, href: `${base}/contacts` },
          { label: contact.name, href: `${base}/contacts/${contact.id}` },
          { label: fr.bo.contacts.anonymize.title },
        ]}
      />
      <AnonymizeContactForm
        agencySlug={ctx.agency.slug}
        contactId={contact.id}
        backHref={`${base}/contacts/${contact.id}`}
        listHref={`${base}/contacts`}
      />
    </Stack>
  );
});
