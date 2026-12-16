import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/dia/Button";
import { DataTable } from "@/components/dia/DataTable";
import { MediaCell } from "@/components/dia/MediaCell";
import { EmptyState } from "@/components/dia/EmptyState";
import { PageHeader } from "@/components/dia/PageHeader";
import { StatusPill } from "@/components/dia/StatusPill";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { platformData, type MemberItem } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../_components/layout";
import { screen } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.team.title };

type Props = { params: Promise<{ agence: string }> };

// B-43 : membres de l'équipe et invitations en attente (BO-11).
export default screen(async function TeamPage({ params }: Props) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "team.manage")) redirect("/systeme/acces-refuse");

  const base = `/${ctx.agency.slug}`;
  const text = fr.bo.team;
  const members = await platformData.listMembers(ctx);

  return (
    <Stack>
      <PageHeader
        title={text.title}

        actions={
          <ButtonLink href={`${base}/equipe/inviter`} icon="plus">
            {text.invite.title}
          </ButtonLink>
        }
      />
      {members.length === 0 ? (
        <EmptyState
          title={text.list.emptyTitle}
          text={text.list.emptyText}
          action={
            <ButtonLink href={`${base}/equipe/inviter`} icon="plus">
              {text.invite.title}
            </ButtonLink>
          }
        />
      ) : (
        <DataTable<MemberItem>
          caption={text.title}
          rows={members}
          rowHref={(row) => `${base}/equipe/${row.id}`}
          columns={[
            {
              key: "name",
              label: text.columns.name,
              media: true,
              render: (row) => (
                <MediaCell person={row.name} title={row.name} subtitle={row.email} />
              ),
            },
            {
              key: "role",
              label: text.columns.role,
              render: (row) => fr.bo.roles[row.role],
            },
            {
              key: "state",
              label: text.columns.state,
              render: (row) => (
                <StatusPill
                  tone={row.pendingInvitation ? "attention" : row.isActive ? "positive" : "neutral"}
                >
                  {row.pendingInvitation
                    ? text.states.pending
                    : row.isActive
                      ? text.states.active
                      : text.states.inactive}
                </StatusPill>
              ),
            },
          ]}
        />
      )}
    </Stack>
  );
});
