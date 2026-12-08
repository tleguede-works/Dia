import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { ContactForm } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.contacts.form.titleCreate };

type Props = { params: Promise<{ agence: string }> };

// B-32 : ajouter un contact (BO-09, VIS-06).
export default screen(async function NewContactPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "contact.create")) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.contacts.form.titleCreate}
        description={ctx.agency.name}
        breadcrumb={[
          { label: fr.bo.contacts.title, href: `${base}/contacts` },
          { label: fr.bo.contacts.form.titleCreate },
        ]}
      />
      <ContactForm
        agencySlug={ctx.agency.slug}
        mode="create"
        defaults={{ name: "", phone: "", email: "" }}
        contactsBase={`${base}/contacts`}
        backHref={`${base}/contacts`}
      />
    </Stack>
  );
});
