import type { Metadata } from "next";
import { ChecklistCard } from "@/components/dia/ChecklistCard";
import { PageHeader } from "@/components/dia/PageHeader";
import { fr } from "@/i18n/fr";
import { platformData } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Stack } from "../_components/layout";
import { screen, type AgencyParams } from "../_components/screen";

export const metadata: Metadata = { title: fr.bo.onboarding.title };

// B-05 : cinq étapes pour que le site reçoive des demandes (BO-15).
export default screen(async function OnboardingPage({ params }: AgencyParams) {
  const { agence } = await params;
  const { ctx } = await requireContext(agence);
  const base = `/${ctx.agency.slug}`;
  const hrefs = {
    identity: `${base}/reglages/identite`,
    visitMode: `${base}/reglages/visites`,
    neighborhoods: `${base}/catalogue/quartiers`,
    team: `${base}/equipe`,
    firstProperty: `${base}/biens/nouveau`,
  } as const;
  const steps = await platformData.getOnboarding(ctx);
  return (
    <Stack>
      <PageHeader title={fr.bo.onboarding.title} description={fr.bo.onboarding.text} />
      <ChecklistCard
        title={fr.bo.onboarding.title}
        items={steps.map((step) => ({
          id: step.id,
          label: fr.bo.onboarding.steps[step.id].label,
          hint: fr.bo.onboarding.steps[step.id].hint,
          done: step.done,
          href: hrefs[step.id],
        }))}
      />
    </Stack>
  );
});
