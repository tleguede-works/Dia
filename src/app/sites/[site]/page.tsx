import { Suspense } from "react";

async function SiteName({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  return <main>DIA — site d&apos;agence : {decodeURIComponent(site)} (page provisoire)</main>;
}

export default function SiteHome({ params }: { params: Promise<{ site: string }> }) {
  return (
    <Suspense fallback={<main>Chargement…</main>}>
      <SiteName params={params} />
    </Suspense>
  );
}
