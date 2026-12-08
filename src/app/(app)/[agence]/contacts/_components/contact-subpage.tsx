import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can, type Permission } from "@/lib/permissions";
import { crmData, type ContactDetailView } from "@/modules/crm";
import type { Ctx } from "@/modules/platform";
import { requireContext } from "@/server/auth";

export type ContactSubPageData = {
  ctx: Ctx;
  contact: ContactDetailView;
  base: string;
};

/** Charge un contact pour un sous-écran (modifier, étape, anonymiser) et applique les gardes. */
export async function loadContactSubPage(
  agence: string,
  id: string,
  permission: Permission,
): Promise<ContactSubPageData> {
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, permission)) redirect("/systeme/acces-refuse");
  const contact = await crmData.getContact(ctx, id);
  if (!contact) notFound();
  const base = `/${ctx.agency.slug}`;
  if (contact.anonymized) redirect(`${base}/contacts/${contact.id}`);
  return { ctx, contact, base };
}

export type ContactSubHeaderProps = {
  contact: ContactDetailView;
  base: string;
  title: string;
};

/** En-tête commun d'un sous-écran de contact, avec le fil d'Ariane. */
export function ContactSubHeader({ contact, base, title }: ContactSubHeaderProps) {
  return (
    <PageHeader
      title={title}
      description={contact.name}
      breadcrumb={[
        { label: fr.bo.contacts.title, href: `${base}/contacts` },
        { label: contact.name, href: `${base}/contacts/${contact.id}` },
        { label: title },
      ]}
    />
  );
}
