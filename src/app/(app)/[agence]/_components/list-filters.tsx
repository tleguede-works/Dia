"use client";

import Link from "next/link";
import { styled } from "@mui/material/styles";
import { Button } from "@/components/dia/Button";
import { TextField } from "@/components/dia/TextField";
import { v } from "@/theme/vars";

export type FilterItem = {
  id: string;
  label: string;
  href: string;
  count?: number;
  active?: boolean;
};

const Nav = styled("nav")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(2),
}));

const FilterLink = styled(Link)(({ theme }) => ({
  ...theme.typography.label,
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(2),
  minHeight: 44,
  padding: `0 ${theme.spacing(4)}`,
  borderRadius: v("radius-pill"),
  border: `1px solid ${v("line")}`,
  background: v("surface-raised"),
  color: v("ink"),
  textDecoration: "none",
  "&[data-active='true']": {
    background: v("brand"),
    borderColor: v("brand"),
    color: v("on-brand"),
  },
  "& .count": { color: v("ink-muted") },
  "&[data-active='true'] .count": { color: v("on-brand") },
}));

const SearchForm = styled("form")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  gap: theme.spacing(3),
  maxWidth: "32rem",
}));

/** Filtres d'une liste, rendus côté serveur : chaque choix est un lien partageable. */
export function ListFilters({ items, label }: { items: readonly FilterItem[]; label: string }) {
  return (
    <Nav aria-label={label}>
      {items.map((item) => (
        <FilterLink
          key={item.id}
          href={item.href}
          data-active={item.active === true}
          aria-current={item.active ? "page" : undefined}
        >
          {item.label}
          {item.count !== undefined && <span className="count">{item.count}</span>}
        </FilterLink>
      ))}
    </Nav>
  );
}

/** Recherche d'une liste par formulaire GET : le filtre reste dans l'URL. */
export function ListSearch({
  label,
  placeholder,
  defaultValue,
  submitLabel,
  hidden,
}: {
  label: string;
  placeholder: string;
  defaultValue?: string;
  submitLabel: string;
  hidden?: Record<string, string | undefined>;
}) {
  return (
    <SearchForm method="get">
      {Object.entries(hidden ?? {}).map(([name, value]) =>
        value ? <input key={name} type="hidden" name={name} value={value} /> : null,
      )}
      <TextField label={label} name="q" defaultValue={defaultValue} placeholder={placeholder} />
      <Button type="submit" variant="secondary" icon="search">
        {submitLabel}
      </Button>
    </SearchForm>
  );
}
