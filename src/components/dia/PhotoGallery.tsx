"use client";

import Image from "next/image";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";
import { Button } from "./Button";
import { Motif } from "./Motif";

export type GalleryPhoto = { src: string; alt: string };

export type PhotoGalleryProps = {
  photos: readonly GalleryPhoto[];
  /** Nombre total de photos du bien, s'il dépasse celles passées ici. */
  total?: number;
  /** Ouvre la visionneuse plein écran. */
  onOpen?: () => void;
};

const DETAIL_WIDTH_PX = 1280;
const DETAIL_HEIGHT_PX = 960;
const THUMB_COUNT = 2;

const DESKTOP_GALLERY_HEIGHT_PX = 440;

const Root = styled("div")(({ theme }) => ({
  position: "relative",
  display: "grid",
  gap: theme.spacing(2),
  overflow: "hidden",
  borderRadius: v("radius-lg"),
  // Mobile : une seule image 4:3 et le bouton ; mosaïque à hauteur maîtrisée dès la tablette.
  gridTemplateColumns: "1fr",
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "2fr 1fr",
    gridTemplateRows: "1fr 1fr",
    height: DESKTOP_GALLERY_HEIGHT_PX,
  },
  "& .main": {
    aspectRatio: "4 / 3",
    [theme.breakpoints.up("md")]: { aspectRatio: "auto", gridRow: "1 / span 2", height: "100%" },
  },
  "& .thumb": { display: "none", [theme.breakpoints.up("md")]: { display: "block", minHeight: 0 } },
  "& .cell": { position: "relative", background: v("surface-200"), overflow: "hidden" },
  "& .cell img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  "& .open": { position: "absolute", right: theme.spacing(3), bottom: theme.spacing(3) },
}));

export function PhotoGallery({ photos, total, onOpen }: PhotoGalleryProps) {
  const count = total ?? photos.length;
  const [main, ...rest] = photos;
  return (
    <Root>
      <div className="cell main">
        {main ? (
          <Image
            src={main.src}
            alt={main.alt}
            width={DETAIL_WIDTH_PX}
            height={DETAIL_HEIGHT_PX}
            priority
            unoptimized
          />
        ) : (
          <Motif />
        )}
      </div>
      {rest.slice(0, THUMB_COUNT).map((photo) => (
        <div className="cell thumb" key={photo.src}>
          <Image
            src={photo.src}
            alt={photo.alt}
            width={DETAIL_WIDTH_PX / 2}
            height={DETAIL_HEIGHT_PX / 2}
            loading="lazy"
            unoptimized
          />
        </div>
      ))}
      {onOpen && count > 0 && (
        <div className="open">
          <Button variant="secondary" icon="photo" size="sm" onClick={onOpen}>
            {fr.property.photoCount(count)}
          </Button>
        </div>
      )}
    </Root>
  );
}
