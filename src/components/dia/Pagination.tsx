"use client";

import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { TOUCH_TARGET_PX } from "@/theme/constants";
import { IconButton } from "./IconButton";

export type PaginationProps = {
  page: number;
  total: number;
  pageSize: number;
  onChange?: (page: number) => void;
};

const Root = styled("nav")(({ theme }) => ({
  ...theme.typography.bodySm,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: theme.spacing(3),
  color: v("ink-muted"),
}));

const Pages = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
}));

const PageButton = styled("button")(({ theme }) => ({
  ...theme.typography.label,
  minWidth: TOUCH_TARGET_PX,
  minHeight: TOUCH_TARGET_PX,
  border: 0,
  borderRadius: "50%",
  background: "transparent",
  color: v("ink"),
  cursor: "pointer",
  // La page courante est remplie : un état visible sans reposer sur la couleur seule (aria-current).
  "&[aria-current='page']": { background: v("brand"), color: v("on-brand"), fontWeight: 700 },
  // Sous 640 px, seuls précédent et suivant restent quand la place manque.
  [theme.breakpoints.down("sm")]: { "&:not([aria-current='page'])": { display: "none" } },
}));

/** Numéros affichés : première, dernière, la page courante et ses voisines. */
export function visiblePages(page: number, pageCount: number): number[] {
  const wanted = new Set([1, pageCount, page - 1, page, page + 1]);
  return [...wanted].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);
}

export function Pagination({ page, total, pageSize, onChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <Root aria-label={fr.pagination.label}>
      <span>{fr.pagination.range(from, to, total)}</span>
      <Pages>
        <IconButton
          icon="chevron-left"
          label={fr.pagination.previous}
          disabled={page <= 1}
          onClick={() => onChange?.(page - 1)}
        />
        {visiblePages(page, pageCount).map((n) => (
          <PageButton
            key={n}
            type="button"
            aria-current={n === page ? "page" : undefined}
            aria-label={fr.pagination.page(n)}
            onClick={() => onChange?.(n)}
          >
            {n}
          </PageButton>
        ))}
        <IconButton
          icon="chevron-right"
          label={fr.pagination.next}
          disabled={page >= pageCount}
          onClick={() => onChange?.(page + 1)}
        />
      </Pages>
    </Root>
  );
}
