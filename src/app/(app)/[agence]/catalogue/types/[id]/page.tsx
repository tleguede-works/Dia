import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { TypeForm, catalogData } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.types.form.titleEdit };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-38 : modifier un type de bien (BO-06).
export default screen(async function EditTypePage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");

  const item = (await catalogData.listTypes(ctx)).find((type) => type.id === id);
  if (!item) notFound();
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.catalog.types.form.titleEdit}
        description={item.name}
        breadcrumb={[
          { label: fr.bo.catalog.types.title, href: `${base}/catalogue` },
          { label: item.name, href: `${base}/catalogue/types/${item.id}` },
          { label: fr.bo.catalog.types.form.titleEdit },
        ]}
      />
      <TypeForm
        agencySlug={ctx.agency.slug}
        mode="edit"
        typeId={item.id}
        defaults={{ name: item.name, icon: item.icon, isActive: item.isActive }}
        backHref={`${base}/catalogue`}
      />
    </Stack>
  );
});
