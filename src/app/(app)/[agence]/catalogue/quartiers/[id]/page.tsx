import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { NeighborhoodForm, catalogData } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.neighborhoods.form.titleEdit };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-42 : modifier, désactiver ou supprimer un quartier (BO-19).
export default screen(async function EditNeighborhoodPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");

  const item = (await catalogData.listNeighborhoods(ctx)).find((n) => n.id === id);
  if (!item) notFound();
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.catalog.neighborhoods.form.titleEdit}
        description={item.name}
        breadcrumb={[
          { label: fr.bo.catalog.neighborhoods.title, href: `${base}/catalogue/quartiers` },
          { label: item.name, href: `${base}/catalogue/quartiers/${item.id}` },
          { label: fr.bo.catalog.neighborhoods.form.titleEdit },
        ]}
      />
      <NeighborhoodForm
        agencySlug={ctx.agency.slug}
        mode="edit"
        neighborhoodId={item.id}
        defaults={{ name: item.name, isActive: item.isActive }}
        backHref={`${base}/catalogue/quartiers`}
      />
    </Stack>
  );
});
