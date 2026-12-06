import { Suspense, type ReactNode } from "react";
import { fr } from "@/i18n/fr";
import { can } from "@/lib/permissions";
import { crmData } from "@/modules/crm";
import { notificationsData } from "@/modules/notifications";
import { logoutAction, setDemoRoleAction } from "@/modules/platform";
import { requireContext } from "@/server/auth";
import { Frame } from "./_components/Frame";
import { PageSkeleton } from "./_components/PageSkeleton";

type AgencyLayoutProps = { children: ReactNode; params: Promise<{ agence: string }> };

async function Shell({ children, params }: AgencyLayoutProps) {
  const { agence } = await params;
  const { session, ctx } = await requireContext(agence);
  const [counts, unread] = await Promise.all([
    crmData.getCounts(ctx),
    notificationsData.unreadCount(ctx),
  ]);
  const base = `/${ctx.agency.slug}`;
  const nav = fr.bo.nav;
  const items = [
    { id: "home", label: nav.home, href: base, icon: "home" as const },
    { id: "properties", label: nav.properties, href: `${base}/biens`, icon: "building" as const },
    {
      id: "inquiries",
      label: nav.inquiries,
      href: `${base}/demandes`,
      icon: "message" as const,
      badge: counts.newInquiries || undefined,
    },
    { id: "visits", label: nav.visits, href: `${base}/visites`, icon: "calendar" as const },
    { id: "contacts", label: nav.contacts, href: `${base}/contacts`, icon: "list" as const },
    ...(can(ctx.role, "catalog.manage")
      ? [{ id: "catalog", label: nav.catalog, href: `${base}/catalogue`, icon: "grid" as const }]
      : []),
    ...(can(ctx.role, "team.manage")
      ? [{ id: "team", label: nav.team, href: `${base}/equipe`, icon: "user" as const }]
      : []),
  ];
  const menuLinks = [
    { label: nav.profile, href: `${base}/profil` },
    ...(can(ctx.role, "settings.manage")
      ? [{ label: nav.settings, href: `${base}/reglages` }]
      : []),
    ...(can(ctx.role, "catalog.manage") ? [{ label: nav.catalog, href: `${base}/catalogue` }] : []),
    ...(can(ctx.role, "team.manage") ? [{ label: nav.team, href: `${base}/equipe` }] : []),
  ];
  return (
    <Frame
      slug={ctx.agency.slug}
      agencyName={ctx.agency.name}
      userName={ctx.userName}
      role={ctx.role}
      items={items}
      unread={unread}
      menuLinks={menuLinks}
      multipleAgencies={session.memberships.length > 1}
      demo={process.env.NODE_ENV !== "production"}
      logout={logoutAction}
      setDemoRole={setDemoRoleAction}
    >
      {children}
    </Frame>
  );
}

export default function AgencyLayout(props: AgencyLayoutProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Shell {...props} />
    </Suspense>
  );
}
