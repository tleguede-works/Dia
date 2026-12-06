import { Suspense } from "react";
import { LegalSite } from "../_components/LegalSite";

type LegalRouteProps = { params: Promise<{ site: string }> };

export default function PrivacyPage({ params }: LegalRouteProps) {
  return (
    <Suspense fallback={null}>
      <LegalSite kind="privacy" params={params} />
    </Suspense>
  );
}
