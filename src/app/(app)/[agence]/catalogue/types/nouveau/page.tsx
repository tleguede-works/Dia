import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { TypeForm } from "@/modules/catalog";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.catalog.types.form.titleCreate };

type Props = { params: Promise<{ agence: string }> };

// B-38 : créer un type de bien (BO-06).
export default screen(async function NewTypePage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "catalog.manage")) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.catalog.types.form.titleCreate}
        description={ctx.agency.name}
        breadcrumb={[
          { label: fr.bo.catalog.types.title, href: `${base}/catalogue` },
          { label: fr.bo.catalog.types.form.titleCreate },
        ]}
      />
      <TypeForm
        agencySlug={ctx.agency.slug}
        mode="create"
        defaults={{ name: "", icon: "building", isActive: true }}
        backHref={`${base}/catalogue`}
      />
    </Stack>
  );
});
