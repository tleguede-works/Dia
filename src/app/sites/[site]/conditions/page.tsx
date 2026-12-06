import { Suspense } from "react";
import { LegalSite } from "../_components/LegalSite";

type LegalRouteProps = { params: Promise<{ site: string }> };

export default function TermsPage({ params }: LegalRouteProps) {
  return (
    <Suspense fallback={null}>
      <LegalSite kind="terms" params={params} />
    </Suspense>
  );
}
