import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { DefForm } from "@/components/dia/DefForm";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { canProcessInquiry, crmData, inquirySteps, processInquiry } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.inquiries.form.title };

type RouteProps = { params: Promise<{ agence: string; id: string }> };

// B-22 : qualifier, refuser ou clore une demande (F.2) ; sans `inquiry.process`, E-02.
export default screen(async function ProcessInquiryPage({ params }: RouteProps) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  const inquiry = await crmData.getInquiry(ctx, id);
  if (!inquiry) notFound();
  if (!canProcessInquiry(ctx, inquiry)) redirect("/systeme/acces-refuse");
  const text = fr.bo.inquiries;
  const back = `/${ctx.agency.slug}/demandes/${id}`;
  const open = inquiry.status === "new" || inquiry.status === "qualified";
  return (
    <Stack>
      <PageHeader
        title={text.form.title}
        description={`${inquiry.contactName} · ${inquiry.propertyTitle}`}
        breadcrumb={[
          { label: text.title, href: `/${ctx.agency.slug}/demandes` },
          { label: inquiry.propertyTitle, href: back },
          { label: text.form.title },
        ]}
      />
      {open ? (
        <DefForm
          title={text.form.title}
          steps={inquirySteps(false)}
          action={processInquiry.bind(null, ctx.agency.slug, id)}
          submitLabel={text.form.submit}
          cancelHref={back}
        />
      ) : (
        <Banner tone="info">
          <p>{text.alreadyHandled}</p>
          <ButtonLink href={back} variant="secondary">
            {fr.bo.common.back}
          </ButtonLink>
        </Banner>
      )}
    </Stack>
  );
});
