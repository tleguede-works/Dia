import { Suspense } from "react";
import { InquirySent } from "../../../../../_components/InquirySent";

type RouteProps = { params: Promise<{ site: string }> };

export default function QuestionPageSent({ params }: RouteProps) {
  return (
    <Suspense fallback={null}>
      <InquirySent kind="information" params={params} />
    </Suspense>
  );
}
