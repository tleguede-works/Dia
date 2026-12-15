"use client";

import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { HeaderRoot, HeaderRow } from "./HeaderShell";

export type BreadcrumbItem = { label: string; href?: string };

export type PageHeaderProps = {
  title: string;
  description?: string;
  /** Le dernier élément est la page courante, non cliquable. */
  breadcrumb?: readonly BreadcrumbItem[];
  /** Une seule action principale, à droite ; les autres sont secondaires. */
  actions?: ReactNode;
  tabs?: ReactNode;
};

const Crumbs = styled("nav")(({ theme }) => ({
  ...theme.typography.bodySm,
  color: v("ink-muted"),
  "& ol": {
    display: "flex",
    flexWrap: "wrap",
    gap: theme.spacing(2),
    margin: 0,
    padding: 0,
    listStyle: "none",
    alignItems: "center",
  },
  // Chaque élément a la hauteur de la cible tactile : lien, séparateur et page courante s'alignent.
  "& li": { display: "inline-flex", alignItems: "center", minHeight: 44 },
  "& li + li::before": { content: '"/"', marginRight: theme.spacing(2) },
  "& a": { display: "inline-flex", alignItems: "center", minHeight: 44, color: v("brand") },
}));

const Title = styled("h1")(({ theme }) => ({ ...theme.typography.displayMd, margin: 0 }));
const Description = styled("p")(({ theme }) => ({
  ...theme.typography.body,
  margin: 0,
  color: v("ink-muted"),
}));
const Actions = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
}));

export function PageHeader({ title, description, breadcrumb, actions, tabs }: PageHeaderProps) {
  return (
    <HeaderRoot>
      {breadcrumb && breadcrumb.length > 0 && (
        <Crumbs aria-label={fr.common.breadcrumb}>
          <ol>
            {breadcrumb.map((item, index) => {
              const current = index === breadcrumb.length - 1;
              return (
                <li key={item.label} aria-current={current ? "page" : undefined}>
                  {item.href && !current ? <a href={item.href}>{item.label}</a> : item.label}
                </li>
              );
            })}
          </ol>
        </Crumbs>
      )}
      <HeaderRow>
        <div>
          <Title>{title}</Title>
          {description && <Description>{description}</Description>}
        </div>
        {actions && <Actions>{actions}</Actions>}
      </HeaderRow>
      {tabs}
    </HeaderRoot>
  );
}
