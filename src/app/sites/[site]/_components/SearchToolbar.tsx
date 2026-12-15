"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { styled, useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Button } from "@/components/dia/Button";
import { FiltersDrawer } from "@/components/dia/FiltersDrawer";
import { SegmentedControl } from "@/components/dia/SegmentedControl";
import { Select } from "@/components/dia/Select";
import { TextField } from "@/components/dia/TextField";
import { fr } from "@/i18n/fr";
import { siteRoutes, type SearchQuery } from "@/lib/routes";
import type { SearchFacets } from "@/server/public";
import { SEARCH_SORTS } from "@/server/public/schemas";
import { v } from "@/theme/vars";

export type SearchToolbarProps = { facets: SearchFacets | null; query: SearchQuery; total: number };

const Bar = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "end",
  justifyContent: "space-between",
  gap: theme.spacing(4),
  padding: theme.spacing(4),
  borderRadius: v("radius-lg"),
  background: v("surface-raised"),
  boxShadow: v("shadow-1"),
  [theme.breakpoints.down("sm")]: { alignItems: "stretch" },
}));

const Fields = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(5),
}));

const SortField = styled("div")(({ theme }) => ({
  minWidth: 220,
  [theme.breakpoints.down("sm")]: {
    width: "100%",
    "& > div": { width: "100%" },
  },
}));

const toAmount = (value: string) => (value.trim() === "" ? undefined : Number(value));

/** Filtres et tri de P-02 : tout s'écrit dans l'URL (PUB-02), la page reste partageable. */
export function SearchToolbar({ facets, query, total }: SearchToolbarProps) {
  const router = useRouter();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<SearchQuery>(query);
  const trigger = useRef<HTMLDivElement>(null);

  const go = (next: SearchQuery) => router.push(siteRoutes.search({ ...next, page: undefined }));
  const apply = () => {
    go(draft);
    setOpen(false);
  };
  const clear = () => {
    setDraft({});
    go({ sort: query.sort });
    setOpen(false);
  };
  const set = (patch: Partial<SearchQuery>) => setDraft((current) => ({ ...current, ...patch }));

  return (
    <Bar ref={trigger}>
      <Button
        variant="secondary"
        icon="sliders"
        onClick={() => {
          setDraft(query);
          setOpen(true);
        }}
      >
        {fr.site.search.filters}
      </Button>
      <SortField>
        <Select
          label={fr.site.search.sortLabel}
          value={query.sort ?? "recommended"}
          onChange={(event) => go({ ...query, sort: event.target.value as SearchQuery["sort"] })}
          options={SEARCH_SORTS.map((sort) => ({ value: sort, label: fr.site.search.sorts[sort] }))}
        />
      </SortField>
      <FiltersDrawer
        open={open}
        variant={isDesktop ? "drawer" : "sheet"}
        count={total}
        onApply={apply}
        onClear={clear}
        onClose={() => setOpen(false)}
      >
        <Fields>
          <SegmentedControl
            label={fr.site.search.transaction}
            value={draft.transaction ?? "any"}
            onChange={(id) =>
              set({ transaction: id === "any" ? undefined : (id as "rent" | "sale") })
            }
            items={[
              { id: "any", label: fr.site.search.transactions.any },
              { id: "rent", label: fr.site.search.transactions.rent },
              { id: "sale", label: fr.site.search.transactions.sale },
            ]}
          />
          <Select
            label={fr.site.search.type}
            value={draft.type ?? ""}
            onChange={(event) => set({ type: event.target.value || undefined })}
            options={[
              { value: "", label: fr.site.search.anyOption },
              ...(facets?.types ?? []).map((type) => ({ value: type.id, label: type.name })),
            ]}
          />
          <Select
            label={fr.site.search.neighborhood}
            value={draft.neighborhood ?? ""}
            onChange={(event) => set({ neighborhood: event.target.value || undefined })}
            options={[
              { value: "", label: fr.site.search.anyOption },
              ...(facets?.neighborhoods ?? []).map((n) => ({ value: n.id, label: n.name })),
            ]}
          />
          <TextField
            label={fr.site.search.budgetMin}
            inputMode="numeric"
            value={draft.price_min ?? ""}
            onChange={(event) => set({ price_min: toAmount(event.target.value) })}
          />
          <TextField
            label={fr.site.search.budgetMax}
            inputMode="numeric"
            value={draft.price_max ?? ""}
            onChange={(event) => set({ price_max: toAmount(event.target.value) })}
          />
        </Fields>
      </FiltersDrawer>
    </Bar>
  );
}
