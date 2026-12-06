import { Suspense } from "react";
import { InquiryPage } from "../../../../_components/InquiryPage";

type RouteProps = { params: Promise<{ site: string; reference: string; slug: string }> };

export default function QuestionPage({ params }: RouteProps) {
  return (
    <Suspense fallback={null}>
      <InquiryPage kind="information" params={params} />
    </Suspense>
  );
}
