import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ButtonLink } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { fr } from "@/i18n/fr";
import { siteRoutes } from "@/lib/routes";
import { parseSearchQuery } from "@/lib/search-query";
import { getAgencyByHost, getSearchFacets, publicApi } from "@/server/public";
import { PageIntro, PageStack } from "../_components/layout";
import { PropertyGrid } from "../_components/PropertyGrid";
import { ResultsSkeleton } from "../_components/ResultsSkeleton";
import { SearchPager } from "../_components/SearchPager";
import { SearchToolbar } from "../_components/SearchToolbar";

type SearchPageProps = {
  params: Promise<{ site: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// P-02 : 20 résultats par page, filtres et tri dans l'URL, rendu côté serveur (PUB-02, PUB-03).
async function Results({ params, searchParams }: SearchPageProps) {
  // La recherche dépend de l'URL et de l'heure : rendue à la requête, jamais préparée au build.
  await connection();
  const { site } = await params;
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const query = parseSearchQuery(await searchParams);
  const { sort, page, ...filters } = query;
  const [result, facets] = await Promise.all([
    publicApi.searchProperties(agency.id, filters, sort ?? "recommended", page ?? 1),
    getSearchFacets(agency.id),
  ]);
  return (
    <>
      <PageIntro>
        <h1>{fr.site.search.title}</h1>
        <p aria-live="polite">{fr.site.search.heading(result.total)}</p>
      </PageIntro>
      <SearchToolbar facets={facets} query={query} total={result.total} />
      {result.items.length === 0 ? (
        <EmptyState
          title={fr.site.search.empty.title}
          text={fr.site.search.empty.text}
          action={
            <ButtonLink href={siteRoutes.search()} variant="secondary">
              {fr.site.search.clear}
            </ButtonLink>
          }
        />
      ) : (
        <PropertyGrid items={result.items} />
      )}
      <SearchPager
        query={query}
        page={result.page}
        total={result.total}
        pageSize={result.page_size}
      />
    </>
  );
}

export default function SearchPage(props: SearchPageProps) {
  return (
    <PageStack>
      <Suspense fallback={<ResultsSkeleton />}>
        <Results {...props} />
      </Suspense>
    </PageStack>
  );
}
