"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";
import { Avatar } from "./Avatar";
import { Motif } from "./Motif";

export type MediaCellProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Photo du bien (variante `list`) ; sans photo, le motif DIA, jamais une zone grise. */
  photo?: string | null;
  /**
   * Vide par défaut : la vignette est collée au titre du bien, qui la nomme déjà ; un texte
   * alternatif ferait lire deux fois le même titre dans le lien de la ligne.
   */
  photoAlt?: string;
  /** Nom d'une personne : initiales à la place de la photo. */
  person?: string;
  size?: "sm" | "md";
};

export const MEDIA_THUMB = { sm: { w: 48, h: 36 }, md: { w: 72, h: 54 } } as const;
const AVATAR_PX = { sm: 36, md: 44 } as const;

const Root = styled("span")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(3),
  minWidth: 0,
  "& .thumb": {
    position: "relative",
    flex: "none",
    overflow: "hidden",
    borderRadius: v("radius-md"),
    background: v("surface-200"),
  },
  "& .thumb img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  "& .text": { display: "grid", minWidth: 0 },
  "& .title": {
    ...theme.typography.label,
    color: v("ink"),
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  "& .subtitle": {
    ...theme.typography.caption,
    color: v("ink-muted"),
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
}));

/** Cellule de liste : vignette du bien ou initiales d'une personne, titre et ligne secondaire. */
export function MediaCell({
  title,
  subtitle,
  photo,
  photoAlt = "",
  person,
  size = "sm",
}: MediaCellProps) {
  const thumb = MEDIA_THUMB[size];
  return (
    <Root>
      {person !== undefined ? (
        <Avatar name={person} size={AVATAR_PX[size]} />
      ) : (
        <span className="thumb" style={{ width: thumb.w, height: thumb.h }}>
          {photo ? (
            <Image
              src={photo}
              alt={photoAlt}
              width={thumb.w}
              height={thumb.h}
              loading="lazy"
              unoptimized
            />
          ) : (
            <Motif />
          )}
        </span>
      )}
      <span className="text">
        <span className="title">{title}</span>
        {subtitle && <span className="subtitle">{subtitle}</span>}
      </span>
    </Root>
  );
}
