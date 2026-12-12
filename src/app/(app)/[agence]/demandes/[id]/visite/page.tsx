import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import {
  assignableAgents,
  convertInquiry,
  crmData,
  isOpenInquiry,
  visitScheduleSteps,
} from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.visits.form.convertTitle };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-26 depuis B-21 : la demande donne le contact et le bien, la visite prend date, heure et agent (F.3).
export default screen(async function ConvertInquiryPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "visit.create")) redirect("/systeme/acces-refuse");
  const inquiry = await crmData.getInquiry(ctx, id);
  if (!inquiry) notFound();
  const base = `/${ctx.agency.slug}`;
  const back = `${base}/demandes/${id}`;
  const text = fr.bo.visits;
  const agents = await assignableAgents(ctx);
  return (
    <Stack>
      <PageHeader
        title={text.form.convertTitle}
        description={`${inquiry.contactName} · ${inquiry.propertyTitle}`}
        breadcrumb={[
          { label: fr.bo.inquiries.title, href: `${base}/demandes` },
          { label: inquiry.propertyTitle, href: back },
          { label: text.form.convertTitle },
        ]}
      />
      {!isOpenInquiry(inquiry) ? (
        <Banner tone="info">
          <p>{text.form.notOpen}</p>
          <ButtonLink href={back} variant="secondary">
            {fr.bo.common.back}
          </ButtonLink>
        </Banner>
      ) : agents.length === 0 ? (
        <Banner tone="attention">
          <p>
            <strong>{text.form.noAgent.title}</strong>
          </p>
          <p>{text.form.noAgent.text}</p>
          <ButtonLink href={`${base}/equipe`} variant="secondary" icon="user">
            {text.form.noAgent.action}
          </ButtonLink>
        </Banner>
      ) : (
        <DefForm
          title={text.form.convertTitle}
          steps={visitScheduleSteps({ agents })}
          action={convertInquiry.bind(null, ctx.agency.slug, id)}
          submitLabel={text.form.submit}
          cancelHref={back}
        />
      )}
    </Stack>
  );
});
