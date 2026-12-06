import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { canConfirm, catalogData, confirmProperty, confirmSteps } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.confirm.title };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-16 : confirmer la disponibilité d'un bien publié ou réservé (BO-05) ; l'agent ne confirme que les siens.
export default screen(async function ConfirmPropertyPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const property = await catalogData.getProperty(ctx, id);
  if (!property) notFound();
  if (!canConfirm(ctx, property)) redirect("/systeme/acces-refuse");
  return (
    <Stack>
      <PageHeader
        title={fr.bo.properties.confirm.title}
        description={property.title}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `/${ctx.agency.slug}/biens` },
          { label: property.title, href: `/${ctx.agency.slug}/biens/${id}` },
          { label: fr.bo.properties.confirm.title },
        ]}
      />
      <DefForm
        title={fr.bo.properties.confirm.title}
        steps={confirmSteps()}
        action={confirmProperty.bind(null, ctx.agency.slug, id)}
        submitLabel={fr.bo.properties.confirm.submit}
        cancelHref={`/${ctx.agency.slug}/biens/${id}`}
      />
    </Stack>
  );
});
