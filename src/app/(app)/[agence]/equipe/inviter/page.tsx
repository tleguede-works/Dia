import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { InviteMemberForm } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.team.invite.title };

type Props = { params: Promise<{ agence: string }> };

// B-44 : inviter un membre (BO-11, ACC-03).
export default screen(async function InviteMemberPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "team.manage")) redirect("/systeme/acces-refuse");
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.team.invite.title}
        description={ctx.agency.name}
        breadcrumb={[
          { label: fr.bo.team.title, href: `${base}/equipe` },
          { label: fr.bo.team.invite.title },
        ]}
      />
      <InviteMemberForm agencySlug={ctx.agency.slug} backHref={`${base}/equipe`} />
    </Stack>
  );
});
