"use client";

import { useRouter } from "next/navigation";
import { styled } from "@mui/material/styles";
import { Motif } from "@/components/dia/Motif";
import { PhotoGallery, type GalleryPhoto } from "@/components/dia/PhotoGallery";

export type PropertyPhotosProps = {
  photos: readonly GalleryPhoto[];
  total: number;
  galleryHref: string;
};

const GALLERY_DESKTOP_HEIGHT_PX = 440;

const NoPhoto = styled("div")(({ theme }) => ({
  position: "relative",
  aspectRatio: "4 / 3",
  overflow: "hidden",
  borderRadius: theme.shape.borderRadius,
  [theme.breakpoints.up("md")]: { aspectRatio: "auto", height: GALLERY_DESKTOP_HEIGHT_PX },
}));

/** Photos de la fiche (PUB-04). Un bien sans photo montre le motif de marque, jamais une zone vide. */
export function PropertyPhotos({ photos, total, galleryHref }: PropertyPhotosProps) {
  const router = useRouter();
  if (photos.length === 0) {
    return (
      <NoPhoto aria-hidden="true">
        <Motif />
      </NoPhoto>
    );
  }
  return <PhotoGallery photos={photos} total={total} onOpen={() => router.push(galleryHref)} />;
}
