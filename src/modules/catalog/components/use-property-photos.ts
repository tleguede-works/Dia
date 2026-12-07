"use client";

import { useEffect, useRef, useState } from "react";
import type { UseFormSetValue } from "react-hook-form";
import type { UploaderItem } from "@/components/dia/PhotoUploader";
import { MAX_PHOTOS, type PropertyInput } from "../schemas";

/** Photos de l'assistant : ajout local, retrait, et libération des URL `blob:` à la fermeture. */
export function usePropertyPhotos(
  initialPhotoCount: number,
  setValue: UseFormSetValue<PropertyInput>,
) {
  const [photos, setPhotos] = useState<UploaderItem[]>([]);
  const livePhotos = useRef<UploaderItem[]>([]);
  useEffect(() => {
    livePhotos.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      for (const item of livePhotos.current) {
        if (item.src?.startsWith("blob:")) URL.revokeObjectURL(item.src);
      }
    };
  }, []);

  const update = (merged: UploaderItem[]) => {
    setPhotos(merged);
    setValue("photoCount", initialPhotoCount + merged.length, { shouldValidate: true });
  };

  const addPhotos = (files: File[]) => {
    const nextItems = files.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      src: URL.createObjectURL(file),
      alt: file.name,
    }));
    update([...photos, ...nextItems].slice(0, MAX_PHOTOS - initialPhotoCount));
  };

  const removePhoto = (id: UploaderItem["id"]) => {
    const found = photos.find((item) => item.id === id);
    if (found?.src?.startsWith("blob:")) URL.revokeObjectURL(found.src);
    update(photos.filter((item) => item.id !== id));
  };

  return {
    photos,
    totalPhotos: initialPhotoCount + photos.length,
    addPhotos,
    removePhoto,
  };
}
