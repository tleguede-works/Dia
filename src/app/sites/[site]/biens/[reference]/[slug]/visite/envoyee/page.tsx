import { Suspense } from "react";
import { InquirySent } from "../../../../../_components/InquirySent";

type RouteProps = { params: Promise<{ site: string }> };

export default function VisitPageSent({ params }: RouteProps) {
  return (
    <Suspense fallback={null}>
      <InquirySent kind="visit_request" params={params} />
    </Suspense>
  );
}
