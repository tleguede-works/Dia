import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { scopeOf } from "@/lib/permissions";
import { catalogData } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";
import { PropertyList } from "../_components/PropertyList";

export const metadata: Metadata = { title: fr.bo.properties.toConfirmTitle };

type Props = { params: Promise<{ agence: string }> };

// B-15 : biens à reconfirmer (BO-05), dans la portée de `property.confirm`.
export default screen(async function PropertiesToConfirmPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!scopeOf(ctx.role, "property.confirm")) redirect("/systeme/acces-refuse");

  const items = await catalogData.listPropertiesToConfirm(ctx);
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.properties.toConfirmTitle}
        description={fr.bo.properties.confirm.text}
        breadcrumb={[
          { label: fr.bo.properties.title, href: `${base}/biens` },
          { label: fr.bo.properties.toConfirmTitle },
        ]}
        actions={
          <ButtonLink href={`${base}/biens`} variant="secondary" icon="arrow-left">
            {fr.bo.properties.backToList}
          </ButtonLink>
        }
      />
      {items.length === 0 ? (
        <EmptyState
          title={fr.bo.properties.confirm.emptyTitle}
          text={fr.bo.properties.confirm.emptyText}
        />
      ) : (
        <PropertyList items={items} base={base} showDeadline confirmLinks />
      )}
    </Stack>
  );
});
