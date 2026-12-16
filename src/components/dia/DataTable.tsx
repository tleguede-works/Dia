import Image from "next/image";
import type { ReactNode } from "react";
import { fr } from "@/i18n/fr";
import { DataTableRoot, THUMB_HEIGHT_PX, THUMB_WIDTH_PX } from "./DataTableRoot";
import { Motif } from "./Motif";

export type DataTableColumn<Row> = {
  key: string;
  label: string;
  align?: "left" | "right";
  /** Montant, date ou nombre : chiffres tabulaires. */
  num?: boolean;
  render?: (row: Row) => ReactNode;
  /** Cellule à vignette ou initiales (MediaCell) : en carte, elle s'affiche sans libellé. */
  media?: boolean;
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

export function DataTable<Row extends DataTableRow>({
  columns,
  rows,
  mode = "auto",
  photo = false,
  rowHref,
  caption,
}: DataTableProps<Row>) {
  return (
    <DataTableRoot data-mode={mode}>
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
                  data-media={column.media || undefined}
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
    </DataTableRoot>
  );
}
