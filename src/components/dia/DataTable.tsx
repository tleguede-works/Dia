import Image from "next/image";
import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Motif } from "./Motif";
import { VISUALLY_HIDDEN } from "./visually-hidden";

export type DataTableColumn<Row> = {
  key: string;
  label: string;
  align?: "left" | "right";
  /** Montant, date ou nombre : chiffres tabulaires. */
  num?: boolean;
  render?: (row: Row) => ReactNode;
};

export type DataTableRow = { id: string | number; photo?: string; photoAlt?: string };

export type DataTableProps<Row extends DataTableRow> = {
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  /** `auto` : tableau dès 640 px, cartes en dessous. */
  mode?: "auto" | "table" | "cards";
  /** Ajoute la colonne image (vignette 72×56, 72×72 en carte) : pour toute liste de biens. */
  photo?: boolean;
  /** Lien de la ligne : posé sur la première cellule, atteignable au clavier. */
  rowHref?: (row: Row) => string;
  /** Nom accessible du tableau. */
  caption: string;
};

const THUMB_WIDTH_PX = 72;
const THUMB_HEIGHT_PX = 56;
// 640 px : seuil du design entre tableau et cartes (AGENTS.md, Mobile).
const CARD_QUERY = "@media (max-width: 639.95px)";

const Root = styled("table")(({ theme }) => ({
  width: "100%",
  borderCollapse: "collapse",
  ...theme.typography.body,
  "& caption, & .sr": VISUALLY_HIDDEN,
  "& th": {
    ...theme.typography.caption,
    padding: `${theme.spacing(3)} ${theme.spacing(4)}`,
    textAlign: "left",
    color: v("ink-muted"),
    borderBottom: `1px solid ${v("line")}`,
  },
  "& td": {
    padding: `${theme.spacing(3)} ${theme.spacing(4)}`,
    borderBottom: `1px solid ${v("line")}`,
    verticalAlign: "middle",
  },
  "& tbody tr:hover": { background: v("surface-200") },
  "& [data-align='right']": { textAlign: "right" },
  "& [data-num='true']": { fontVariantNumeric: "tabular-nums" },
  "& .thumb": {
    display: "block",
    width: THUMB_WIDTH_PX,
    height: THUMB_HEIGHT_PX,
    borderRadius: v("radius-md"),
    overflow: "hidden",
    background: v("surface-200"),
  },
  "& .thumb img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  "& a.cell-link": { color: v("ink"), textDecoration: "none", fontWeight: 600 },
  "& a.cell-link:hover": { color: v("brand") },
  // Cartes : chaque ligne devient un bloc, chaque cellule garde son libellé (data-label).
  [`&[data-mode='cards'], &[data-mode='auto']`]: {},
  [`&[data-mode='cards']`]: cardStyles(theme),
  [`&[data-mode='auto']`]: { [CARD_QUERY]: cardStyles(theme) },
}));

function cardStyles(theme: { spacing: (n: number) => string }) {
  return {
    "& thead": VISUALLY_HIDDEN,
    "& tbody, & tr, & td": { display: "block" },
    "& tr": {
      marginBottom: theme.spacing(3),
      padding: theme.spacing(4),
      borderRadius: v("radius-lg"),
      background: v("surface-raised"),
      boxShadow: v("shadow-1"),
    },
    "& td": {
      display: "flex",
      justifyContent: "space-between",
      gap: theme.spacing(4),
      padding: `${theme.spacing(1.5)} 0`,
      border: 0,
    },
    "& td::before": { content: "attr(data-label)", color: v("ink-muted") },
    "& td.photo-cell::before, & td.title-cell::before": { content: "none" },
    "& td.photo-cell": { justifyContent: "flex-start" },
    "& td[data-align='right']": { textAlign: "left" },
  };
}

export function DataTable<Row extends DataTableRow>({
  columns,
  rows,
  mode = "auto",
  photo = false,
  rowHref,
  caption,
}: DataTableProps<Row>) {
  return (
    <Root data-mode={mode}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {photo && (
            <th scope="col">
              <span className="sr">{fr.table.photoColumn}</span>
            </th>
          )}
          {columns.map((column) => (
            <th key={column.key} scope="col" data-align={column.align ?? "left"}>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            {photo && (
              <td className="photo-cell">
                <span className="thumb">
                  {row.photo ? (
                    <Image
                      src={row.photo}
                      alt={row.photoAlt ?? ""}
                      width={THUMB_WIDTH_PX}
                      height={THUMB_HEIGHT_PX}
                      loading="lazy"
                      unoptimized
                    />
                  ) : (
                    <Motif />
                  )}
                </span>
              </td>
            )}
            {columns.map((column, index) => {
              const content = column.render
                ? column.render(row)
                : String((row as Record<string, unknown>)[column.key] ?? "");
              return (
                <td
                  key={column.key}
                  className={index === 0 ? "title-cell" : undefined}
                  data-label={column.label}
                  data-align={column.align ?? "left"}
                  data-num={column.num ?? false}
                >
                  {index === 0 && rowHref ? (
                    <a className="cell-link" href={rowHref(row)}>
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </Root>
  );
}
