import type { ReactNode } from "react";
import { MediaCell } from "@/components/dia/MediaCell";
import { Panel } from "@/components/dia/Panel";
import { RowList } from "@/components/dia/RowList";
import { fr } from "@/i18n/fr";
import { formatPhone } from "@/lib/format/phone";
import type { Ctx } from "@/modules/platform";
import { FormGrid } from "./layout";
import { withThumbs } from "./with-thumbs";

export type FormContextItem = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  /** Vignette du bien concerné. */
  photo?: string | null;
  /** Nom de la personne concernée : ses initiales. */
  person?: string;
};

export type FormLayoutProps = {
  children: ReactNode;
  /** Ce que le formulaire modifie (bien, contact) : rappelé en photo à côté du formulaire. */
  context?: readonly FormContextItem[];
};

/** Formulaire du back-office et, dès 1200 px, une colonne qui rappelle le bien ou le contact. */
export function FormLayout({ children, context }: FormLayoutProps) {
  return (
    <FormGrid>
      <div className="form">{children}</div>
      {context && context.length > 0 && (
        <aside className="context">
          <Panel id="contexte" title={fr.bo.panels.context} icon="info" flush>
            <RowList
              label={fr.bo.panels.context}
              items={context.map((item) => ({
                id: item.id,
                href: item.href,
                primary: (
                  <MediaCell
                    title={item.title}
                    subtitle={item.subtitle}
                    photo={item.person === undefined ? (item.photo ?? null) : undefined}
                    person={item.person}
                    size="md"
                  />
                ),
              }))}
            />
          </Panel>
        </aside>
      )}
    </FormGrid>
  );
}

export type FormContextSource = {
  propertyId: string;
  propertyTitle: string;
  propertyReference: string;
  contactId?: string;
  contactName?: string;
  contactPhone?: string | null;
};

/** Rappel du bien (en photo) et, s'il y en a un, du contact concernés par un formulaire. */
export async function formContext(
  ctx: Ctx,
  base: string,
  source: FormContextSource,
): Promise<FormContextItem[]> {
  const [row] = await withThumbs(ctx, [source]);
  const items: FormContextItem[] = [
    {
      id: source.propertyId,
      href: `${base}/biens/${source.propertyId}`,
      title: source.propertyTitle,
      subtitle: source.propertyReference,
      photo: row.thumb,
    },
  ];
  if (source.contactId && source.contactName) {
    items.push(personContext(base, source.contactId, source.contactName, source.contactPhone));
  }
  return items;
}

/** Rappel d'un bien seul (formulaires d'un bien). */
export function propertyContext(
  ctx: Ctx,
  base: string,
  property: { id: string; title: string; reference: string },
): Promise<FormContextItem[]> {
  return formContext(ctx, base, {
    propertyId: property.id,
    propertyTitle: property.title,
    propertyReference: property.reference,
  });
}

/** Rappel d'un contact : ses initiales, son nom et son numéro. */
export function personContext(
  base: string,
  id: string,
  name: string,
  phone?: string | null,
): FormContextItem {
  return {
    id,
    href: `${base}/contacts/${id}`,
    title: name,
    subtitle: phone ? formatPhone(phone) : undefined,
    person: name,
  };
}
