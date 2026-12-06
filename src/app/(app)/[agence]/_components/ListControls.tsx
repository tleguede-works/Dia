"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Chip } from "@/components/dia/Chip";
import { Pagination } from "@/components/dia/Pagination";
import { Filters } from "./layout";

export type FilterChipsProps = {
  /** Paramètre d'URL (`statut`, `quand`…) : les filtres vivent dans l'URL. */
  param: string;
  label: string;
  items: readonly { id: string; label: string; count?: number }[];
  /** Valeur courante ; `""` = tous. */
  value: string;
};

/** Pastilles de filtre : un seul choix, écrit dans l'URL ; la liste reste rendue côté serveur. */
export function FilterChips({ param, label, items, value }: FilterChipsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const go = (id: string) => {
    const next = new URLSearchParams(params.toString());
    if (id) next.set(param, id);
    else next.delete(param);
    next.delete("page");
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };
  return (
    <Filters aria-label={label}>
      {items.map((item) => (
        <Chip
          key={item.id}
          selected={item.id === value}
          count={item.count}
          aria-pressed={item.id === value}
          onClick={() => go(item.id)}
        >
          {item.label}
        </Chip>
      ))}
    </Filters>
  );
}

export type PagerProps = { page: number; total: number; pageSize: number };

/** Pagination de 20 par page (H.10) : la page vit dans l'URL. */
export function Pager({ page, total, pageSize }: PagerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  if (total <= pageSize) return null;
  return (
    <Pagination
      page={page}
      total={total}
      pageSize={pageSize}
      onChange={(next) => {
        const query = new URLSearchParams(params.toString());
        query.set("page", String(next));
        router.push(`${pathname}?${query.toString()}`);
      }}
    />
  );
}
