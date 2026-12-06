import type { Metadata } from "next";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { platformData, ProfileForm } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../../_components/layout";
import { screen, type AgencyParams } from "../../_components/screen";

export const metadata: Metadata = { title: fr.bo.profile.editTitle };

// B-08 : modifier mon profil et mon mot de passe (ACC-05).
export default screen(async function EditProfilePage({ params }: AgencyParams) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const profile = await platformData.getProfile(ctx);
  return (
    <Stack>
      <PageHeader
        title={fr.bo.profile.editTitle}
        breadcrumb={[
          { label: fr.bo.profile.title, href: `/${ctx.agency.slug}/profil` },
          { label: fr.bo.profile.editTitle },
        ]}
      />
      <ProfileForm
        defaults={{ name: profile.name, phone: profile.phone?.replace(/^\+228/, "") ?? "" }}
      />
    </Stack>
  );
});
