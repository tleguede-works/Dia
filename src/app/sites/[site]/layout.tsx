import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { BrandThemeProvider } from "@/components/dia/BrandThemeProvider";
import { ButtonLink } from "@/components/dia/Button";
import { SiteFooter } from "@/components/dia/SiteFooter";
import { SiteHeader } from "@/components/dia/SiteHeader";
import { fr } from "@/i18n/fr";
import { siteRoutes } from "@/lib/routes";
import { whatsappUrl } from "@/lib/whatsapp";
import { getAgencyByHost, getSearchFacets } from "@/server/public";
import { AgencyContact } from "./_components/AgencyContact";
import { SiteSkeleton } from "./_components/SiteSkeleton";

type SiteLayoutProps = { children: ReactNode; params: Promise<{ site: string }> };

const LAND_TYPE_NAME = "Terrain";

async function SiteShell({ children, params }: SiteLayoutProps) {
  const { site } = await params;
  // Un hôte inconnu donne E-01 (architecture.md §Host Resolution).
  const agency = await getAgencyByHost(site);
  if (!agency) notFound();
  const facets = await getSearchFacets(agency.id);
  const landType = facets?.types.find((type) => type.name === LAND_TYPE_NAME)?.id;
  const items = [
    { id: "home", label: fr.site.nav.home, href: siteRoutes.home() },
    { id: "rent", label: fr.site.nav.rent, href: siteRoutes.search({ transaction: "rent" }) },
    { id: "buy", label: fr.site.nav.buy, href: siteRoutes.search({ transaction: "sale" }) },
    { id: "land", label: fr.site.nav.land, href: siteRoutes.search({ type: landType }) },
  ];
  const legalLinks = (["legal_notice", "privacy", "terms"] as const).map((kind) => ({
    label: fr.site.legal[kind],
    href: siteRoutes.legal(kind),
  }));
  return (
    <BrandThemeProvider primaryColor={agency.primary_color}>
      <SiteHeader
        brand={agency.name}
        items={items}
        action={
          <ButtonLink href={siteRoutes.contact()} size="sm" variant="secondary">
            {fr.site.nav.contact}
          </ButtonLink>
        }
      />
      <main id="contenu">{children}</main>
      <SiteFooter
        brand={agency.name}
        about={fr.site.footer.about}
        nav={[
          ...items.slice(1).map(({ label, href }) => ({ label, href })),
          { label: fr.site.nav.contact, href: siteRoutes.contact() },
        ]}
        links={legalLinks}
        contact={<AgencyContact agency={agency} />}
        action={
          // Secondaire : l'action principale reste celle de la page (ui-components.md §Screens).
          <ButtonLink
            href={whatsappUrl(agency.whatsapp_e164)}
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
            variant="secondary"
            icon="message"
          >
            {fr.contact.whatsapp}
          </ButtonLink>
        }
      />
    </BrandThemeProvider>
  );
}

// `params` est dynamique : sous `cacheComponents`, il se lit dans un <Suspense>.
export default function SiteLayout(props: SiteLayoutProps) {
  return (
    <Suspense fallback={<SiteSkeleton />}>
      <SiteShell {...props} />
    </Suspense>
  );
}
