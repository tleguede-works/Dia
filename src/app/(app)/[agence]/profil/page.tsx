import type { Metadata } from "next";
import { ButtonLink } from "@/components/dia/Button";
import { DescriptionList } from "@/components/dia/DescriptionList";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { formatPhone } from "@/lib/format/phone";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../_components/layout";
import { screen, type AgencyParams } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.profile.title };

// B-07 : mon profil, en lecture (ACC-05).
export default screen(async function ProfilePage({ params }: AgencyParams) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const profile = await platformData.getProfile(ctx);
  const text = fr.bo.profile;
  return (
    <Stack>
      <PageHeader
        title={text.title}
        actions={
          <ButtonLink href={`/${ctx.agency.slug}/profil/modifier`} icon="edit">
            {text.edit}
          </ButtonLink>
        }
      />
      <DescriptionList
        columns={1}
        items={[
          { label: text.name, value: profile.name },
          { label: text.email, value: profile.email },
          {
            label: text.phone,
            value: profile.phone ? formatPhone(profile.phone) : fr.bo.common.emptyValue,
          },
          { label: text.role, value: fr.bo.roles[ctx.role] },
          { label: text.agency, value: ctx.agency.name },
        ]}
      />
    </Stack>
  );
});
