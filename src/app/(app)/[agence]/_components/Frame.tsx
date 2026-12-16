"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { Avatar } from "@/components/dia/Avatar";
import { BottomBar } from "@/components/dia/BottomBar";
import { Icon } from "@/components/dia/Icon";
import { Menu, type MenuEntry } from "@/components/dia/Menu";
import type { NavItem } from "@/components/dia/NavList";
import { Sidebar } from "@/components/dia/Sidebar";
import { TopBar } from "@/components/dia/TopBar";
import { fr } from "@/i18n/fr";
import { ROLE_KEYS, type RoleKey } from "@/lib/permissions";
import { v } from "@/theme/vars";

export type FrameProps = {
  slug: string;
  agencyName: string;
  userName: string;
  role: RoleKey;
  /** Destinations de la barre latérale (7 au plus) ; les cinq premières vont dans la barre basse. */
  items: readonly NavItem[];
  unread: number;
  /** Entrées du menu utilisateur selon les droits. */
  menuLinks: readonly { label: string; href: string }[];
  multipleAgencies: boolean;
  demo: boolean;
  /** Actions serveur passées par la page : le cadre client n'importe pas le module (frontières). */
  logout: () => Promise<void>;
  setDemoRole: (role: string) => Promise<void>;
  children: ReactNode;
};

const BOTTOM_ITEMS = 5;

const Root = styled("div")(({ theme }) => ({
  minHeight: "100dvh",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  background: v("surface-100"),
  color: v("ink"),
  [theme.breakpoints.up("md")]: { gridTemplateColumns: "15rem minmax(0, 1fr)" },
  // La barre latérale reste en place et défile seule : le défilement de la page ne l'emporte pas.
  "& .side": {
    display: "none",
    [theme.breakpoints.up("md")]: {
      display: "block",
      position: "sticky",
      top: 0,
      height: "100dvh",
      overflowY: "auto",
      overscrollBehavior: "contain",
    },
  },
  "& .bottom": { [theme.breakpoints.up("md")]: { display: "none" } },
  "& .content": {
    minWidth: 0,
    paddingBottom: 96,
    [theme.breakpoints.up("md")]: { paddingBottom: 0 },
  },
  "& main": {
    padding: theme.spacing(5),
    [theme.breakpoints.up("md")]: { padding: theme.spacing(8) },
  },
  "& .page": { width: "100%", maxWidth: 1280, margin: "0 auto" },
}));

const Bell = styled(Link)(({ theme }) => ({
  position: "relative",
  display: "inline-grid",
  placeItems: "center",
  width: 44,
  height: 44,
  color: v("ink"),
  "& .count": {
    ...theme.typography.caption,
    position: "absolute",
    top: 2,
    right: 0,
    minWidth: 18,
    height: 18,
    padding: theme.spacing(0, 1),
    borderRadius: v("radius-pill"),
    background: v("terre"),
    color: v("on-terre"),
    textAlign: "center",
  },
}));

const SidebarFooter = styled("div")(({ theme }) => ({
  ...theme.typography.bodySm,
  display: "grid",
  gap: theme.spacing(1),
  paddingTop: theme.spacing(4),
  borderTop: `1px solid ${v("line")}`,
}));

// L'accueil ne s'active que sur sa propre adresse : sinon toute page sans entrée (réglages,
// notifications) surlignait « Accueil ».
export function activeOf(
  items: readonly NavItem[],
  pathname: string,
  home: string,
): string | undefined {
  return [...items]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) =>
        pathname === item.href || (item.href !== home && pathname.startsWith(`${item.href}/`)),
    )?.id;
}

/** Cadre du back-office : barre latérale dès 900 px, barre basse en dessous ; cloche et menu utilisateur en haut. */
export function Frame({
  slug,
  agencyName,
  userName,
  role,
  items,
  unread,
  menuLinks,
  multipleAgencies,
  demo,
  logout,
  setDemoRole,
  children,
}: FrameProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const home = `/${slug}`;
  const active = activeOf(items, pathname, home);

  const entries: MenuEntry[] = [
    ...menuLinks.map((link) => ({ label: link.label, onSelect: () => router.push(link.href) })),
    ...(multipleAgencies
      ? [{ label: fr.bo.nav.switchAgency, onSelect: () => router.push("/choisir-agence") }]
      : []),
    ...(demo
      ? ROLE_KEYS.filter((key) => key !== role).map((key, i) => ({
          label: `${fr.bo.nav.demoRole} : ${fr.bo.roles[key]}`,
          divider: i === 0,
          onSelect: () =>
            startTransition(async () => {
              await setDemoRole(key);
              router.refresh();
            }),
        }))
      : []),
    {
      label: fr.bo.nav.logout,
      danger: true,
      divider: true,
      onSelect: () =>
        startTransition(async () => {
          await logout();
          router.push("/connexion");
        }),
    },
  ];

  return (
    <Root>
      <aside className="side" aria-label={fr.bo.nav.main}>
        <Sidebar
          items={items}
          active={active}
          brand={fr.common.brand}
          footer={
            <SidebarFooter>
              <strong>{agencyName}</strong>
            </SidebarFooter>
          }
        />
      </aside>
      <div className="content">
        <TopBar
          title={agencyName}
          subtitle={fr.bo.roles[role]}
          trailing={
            <>
              <Bell
                href={`${home}/notifications`}
                aria-label={`${fr.bo.nav.notifications}${unread ? ` (${unread})` : ""}`}
              >
                <Icon name="bell" size={22} />
                {unread > 0 && (
                  <span className="count" aria-hidden="true">
                    {unread}
                  </span>
                )}
              </Bell>
              <Menu
                label={fr.bo.nav.userMenu}
                align="right"
                items={entries}
                trigger={(open) => (
                  <button
                    type="button"
                    onClick={open}
                    aria-label={fr.bo.nav.userMenu}
                    style={{
                      background: "none",
                      border: 0,
                      minWidth: 44,
                      minHeight: 44,
                      cursor: "pointer",
                    }}
                  >
                    <Avatar name={userName} />
                  </button>
                )}
              />
            </>
          }
        />
        <main id="contenu">
          <div className="page">{children}</div>
        </main>
      </div>
      <div className="bottom">
        <BottomBar items={items.slice(0, BOTTOM_ITEMS)} active={active} />
      </div>
    </Root>
  );
}
