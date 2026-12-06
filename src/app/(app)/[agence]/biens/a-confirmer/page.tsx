import type { Metadata } from "next";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { catalogData } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { PropertyCards } from "../../_components/PropertyCards";
import { screen, type AgencyParams } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.properties.toConfirmTitle };

// B-15 : biens périmés à reconfirmer (J+30, BO-05) ; l'agent ne voit que les siens.
export default screen(async function ToConfirmPage({ params }: AgencyParams) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const items = await catalogData.listPropertiesToConfirm(ctx);
  const text = fr.bo.properties;
  return (
    <Stack>
      <PageHeader
        title={text.toConfirmTitle}
        description={text.toConfirmText}
        breadcrumb={[
          { label: text.title, href: `/${ctx.agency.slug}/biens` },
          { label: text.toConfirmTitle },
        ]}
      />
      {items.length === 0 ? (
        <EmptyState title={text.emptyToConfirm.title} text={text.emptyToConfirm.text} />
      ) : (
        <PropertyCards items={items} base={`/${ctx.agency.slug}`} />
      )}
    </Stack>
  );
});
