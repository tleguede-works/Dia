import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { PROPERTY_STATUS } from "@/lib/property-status";
import { catalogData } from "@/modules/catalog";
import { assignableAgents, createVisit, crmData, visitCreateSteps } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { screen, type AgencyParams } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.form.createTitle };

type NewVisitPageProps = AgencyParams & {
  searchParams: Promise<{ contact?: string; bien?: string }>;
};

// B-26 (créer) : entrée depuis B-31 (fiche contact) ou par lien direct avec le contact et le bien.
export default screen(async function NewVisitPage({ params, searchParams }: NewVisitPageProps) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "visit.create")) redirect("/systeme/acces-refuse");
  const query = await searchParams;
  const [contacts, properties, agents] = await Promise.all([
    crmData.listContacts(ctx, {}),
    catalogData.listProperties(ctx, { page: 1 }),
    assignableAgents(ctx),
  ]);
  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.visits;
  const contactChoices = contacts
    .filter((contact) => !contact.anonymized)
    .map((contact) => ({
      value: contact.id,
      label: contact.phone ? `${contact.name} · ${contact.phone}` : contact.name,
    }));
  const propertyChoices = properties.items
    .filter((property) => property.status === PROPERTY_STATUS.published)
    .map((property) => ({
      value: property.id,
      label: `${property.reference} · ${property.title}`,
    }));
  const defaults = {
    ...(contactChoices.some((choice) => choice.value === query.contact)
      ? { contact: query.contact! }
      : {}),
    ...(propertyChoices.some((choice) => choice.value === query.bien)
      ? { property: query.bien! }
      : {}),
  };
  return (
    <Stack>
      <PageHeader
        title={text.form.createTitle}
        breadcrumb={[
          { label: text.title, href: `${base}/visites` },
          { label: text.form.createTitle },
        ]}
      />
      {agents.length === 0 ? (
        <Banner tone="attention">
          <p>
            <strong>{text.form.noAgent.title}</strong>
          </p>
          <p>{text.form.noAgent.text}</p>
          <ButtonLink href={`${base}/equipe`} variant="secondary" icon="user">
            {text.form.noAgent.action}
          </ButtonLink>
        </Banner>
      ) : (
        <DefForm
          title={text.form.createTitle}
          steps={visitCreateSteps({
            contacts: contactChoices,
            properties: propertyChoices,
            agents,
          })}
          defaults={defaults}
          action={createVisit.bind(null, ctx.agency.slug)}
          submitLabel={text.form.submit}
          cancelHref={`${base}/visites`}
        />
      )}
    </Stack>
  );
});
