import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { MemberForm, platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { screen } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.team.member.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-45 : rôle, désactivation, réactivation ou renvoi d'invitation (BO-11, ACC-04).
export default screen(async function MemberPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "team.manage")) redirect("/systeme/acces-refuse");

  const member = await platformData.getMember(ctx, id);
  if (!member) notFound();
  const base = `/${ctx.agency.slug}`;

  return (
    <Stack>
      <PageHeader
        title={fr.bo.team.member.title}
        description={member.name}
        breadcrumb={[
          { label: fr.bo.team.title, href: `${base}/equipe` },
          { label: member.name, href: `${base}/equipe/${member.id}` },
          { label: fr.bo.team.member.title },
        ]}
      />
      <MemberForm
        agencySlug={ctx.agency.slug}
        memberId={member.id}
        pendingInvitation={member.pendingInvitation}
        isSelf={member.id === ctx.memberId}
        role={member.role}
        isActive={member.isActive}
        backHref={`${base}/equipe`}
      />
    </Stack>
  );
});
