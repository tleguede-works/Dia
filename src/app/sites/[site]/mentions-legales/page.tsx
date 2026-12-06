import { Suspense } from "react";
import { LegalSite } from "../_components/LegalSite";

type LegalRouteProps = { params: Promise<{ site: string }> };

export default function LegalNoticePage({ params }: LegalRouteProps) {
  return (
    <Suspense fallback={null}>
      <LegalSite kind="legal_notice" params={params} />
    </Suspense>
  );
}
