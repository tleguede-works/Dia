import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { crmData, INQUIRY_TERMINAL_STATUSES, InquiryProcessForm } from "@/modules/crm";
import { requireContext } from "@/server/auth";
import { Stack } from "../../../_components/layout";
import { FormLayout, formContext } from "../../../_components/form-layout";
import { screen } from "../../../_components/screen";

export const metadata: Metadata = { title: fr.bo.inquiries.process.title };

type Props = { params: Promise<{ agence: string; id: string }> };

// B-22 : qualifier, refuser ou clore une demande (BO-07, F.2).
export default screen(async function ProcessInquiryPage({ params }: Props) {
  const { agence, id } = await params;
  const { ctx } = await requireContext(agence);
  if (!can(ctx.role, "inquiry.process")) redirect("/systeme/acces-refuse");

  const inquiry = await crmData.getInquiry(ctx, id);
  if (!inquiry) notFound();
  const base = `/${ctx.agency.slug}`;
  if (INQUIRY_TERMINAL_STATUSES.has(inquiry.status)) redirect(`${base}/demandes/${inquiry.id}`);

  const context = await formContext(ctx, base, inquiry);
  return (
    <Stack>
      <PageHeader
        title={fr.bo.inquiries.process.title}
        description={`${inquiry.contactName} · ${inquiry.propertyTitle}`}
        breadcrumb={[
          { label: fr.bo.inquiries.title, href: `${base}/demandes` },
          { label: inquiry.contactName, href: `${base}/demandes/${inquiry.id}` },
          { label: fr.bo.inquiries.process.title },
        ]}
      />
      <FormLayout context={context}>
        <InquiryProcessForm
          agencySlug={ctx.agency.slug}
          inquiryId={inquiry.id}
          backHref={`${base}/demandes/${inquiry.id}`}
        />
      </FormLayout>
    </Stack>
  );
});
