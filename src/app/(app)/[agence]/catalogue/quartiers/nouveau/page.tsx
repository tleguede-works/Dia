import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { NeighborhoodForm } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.neighborhoods.form.titleCreate };

type Props = { params: Promise<{ agence: string }> };

// B-42 : créer un quartier (BO-19).
export default screen(async function NewNeighborhoodPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.catalog.neighborhoods.form.titleCreate}
        description={ctx.agency.name}
        breadcrumb={[
          { label: fr.bo.catalog.neighborhoods.title, href: `${base}/catalogue/quartiers` },
          { label: fr.bo.catalog.neighborhoods.form.titleCreate },
        ]}
      />
      <NeighborhoodForm
        agencySlug={ctx.agency.slug}
        mode="create"
        defaults={{ name: "", isActive: true }}
        backHref={`${base}/catalogue/quartiers`}
      />
    </Stack>
  );
});
