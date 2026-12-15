import { Suspense } from "react";
import { ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { Hero } from "@/components/dia/Hero";
import { fr } from "@/i18n/fr";
import { siteRoutes } from "@/lib/routes";
import { getAgencyByHost, getHomeSections, getSearchFacets } from "@/server/public";
import { notFound } from "next/navigation";
import { Actions, Page, Section } from "./_components/layout";
import { PropertyGrid } from "./_components/PropertyGrid";

type SitePageProps = { params: Promise<{ site: string }> };

const SECTION_ORDER = ["featured", "new", "rent", "sale", "land"] as const;

// P-01 : « À la une », « Nouveautés », puis une rubrique par catégorie ; toute rubrique vide est masquée (PUB-01).
async function HomeContent({ params }: SitePageProps) {
  const { site } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const [sections, facets] = await Promise.all([
    getHomeSections(agency.id),
    getSearchFacets(agency.id),
  ]);
  const visible = SECTION_ORDER.filter((key) => sections[key].length > 0);
  const landType = facets?.types.find((type) => type.name === "Terrain")?.id;
  return (
    <>
      <Hero title={fr.site.home.heroTitle} text={fr.site.home.heroText}>
        <Actions>
          <ButtonLink href={siteRoutes.search()} variant="accent" icon="search">
            {fr.site.nav.search}
          </ButtonLink>
          <ButtonLink
            href={siteRoutes.search({ transaction: "rent" })}
            variant="secondary"
            size="sm"
          >
            {fr.site.home.rent}
          </ButtonLink>
          <ButtonLink
            href={siteRoutes.search({ transaction: "sale" })}
            variant="secondary"
            size="sm"
          >
            {fr.site.home.sale}
          </ButtonLink>
          <ButtonLink
            href={siteRoutes.search(landType ? { type: landType } : {})}
            variant="secondary"
            size="sm"
          >
            {fr.site.home.land}
          </ButtonLink>
        </Actions>
      </Hero>
      <Page>
        {visible.length === 0 && (
          <EmptyState title={fr.site.home.empty.title} text={fr.site.home.empty.text} />
        )}
        {visible.map((key) => (
          <Section key={key} id={`rubrique-${key}`} title={fr.site.home[key]}>
            <PropertyGrid items={sections[key]} spotlight={key === "featured"} />
          </Section>
        ))}
        {visible.length > 0 && (
          <ButtonLink href={siteRoutes.search()} variant="secondary">
            {fr.site.home.seeAll}
          </ButtonLink>
        )}
      </Page>
    </>
  );
}

export default function SiteHome(props: SitePageProps) {
  return (
    <Suspense fallback={null}>
      <HomeContent {...props} />
    </Suspense>
  );
}
