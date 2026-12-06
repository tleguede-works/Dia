"use client";

import Image from "next/image";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { ACCEPTED_PHOTO_TYPES, MAX_PHOTOS_PER_PROPERTY, checkPhotoFile } from "@/lib/photo-limits";
import { v } from "@/theme/vars";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import { Skeleton } from "./Skeleton";

export type UploaderItem = {
  id: string | number;
  src?: string;
  alt: string;
  state?: "uploading" | "error";
  /** Avancement de l'envoi, de 0 à 100. */
  progress?: number;
};

export type PhotoUploaderProps = {
  items: readonly UploaderItem[];
  max?: number;
  /** Fichiers acceptés (format et poids vérifiés) ; la réduction et l'envoi sont faits par l'appelant. */
  onAdd: (files: File[]) => void;
  onRemove: (id: UploaderItem["id"]) => void;
};

const Grid = styled("ul")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
  gap: theme.spacing(3),
  margin: 0,
  padding: 0,
  listStyle: "none",
  "& li": {
    position: "relative",
    aspectRatio: "4 / 3",
    overflow: "hidden",
    borderRadius: v("radius-md"),
    background: v("surface-200"),
  },
  "& img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  "& [role='progressbar']": {
    position: "absolute",
    left: 0,
    bottom: 0,
    height: 4,
    background: v("brand"),
  },
  "& .remove": { position: "absolute", top: 0, right: 0 },
  "& .cover": {
    ...theme.typography.caption,
    position: "absolute",
    left: theme.spacing(2),
    bottom: theme.spacing(2),
    padding: `0 ${theme.spacing(2)}`,
    borderRadius: v("radius-pill"),
    background: v("ochre"),
    color: v("on-ochre"),
    fontWeight: 700,
  },
  // Un échec se dit en texte avec une icône : le cadre rouge n'est qu'un renfort.
  "& .failed": {
    ...theme.typography.caption,
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
    padding: theme.spacing(2),
    background: v("negative-tint"),
    color: v("negative"),
  },
}));

const Hint = styled("p")(({ theme }) => ({
  ...theme.typography.bodySm,
  margin: `${theme.spacing(3)} 0 0`,
  color: v("ink-muted"),
}));
const Rejection = styled("p")(({ theme }) => ({
  ...theme.typography.bodySm,
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1.5),
  margin: `${theme.spacing(2)} 0 0`,
  color: v("negative"),
}));

export function PhotoUploader({
  items,
  max = MAX_PHOTOS_PER_PROPERTY,
  onAdd,
  onRemove,
}: PhotoUploaderProps) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [rejection, setRejection] = useState<"type" | "size" | null>(null);
  const full = items.length >= max;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    const room = max - items.length;
    const accepted: File[] = [];
    let refused: "type" | "size" | null = null;
    for (const file of files) {
      const verdict = checkPhotoFile(file);
      if (verdict === true) accepted.push(file);
      else refused = verdict;
    }
    setRejection(refused);
    if (accepted.length > 0) onAdd(accepted.slice(0, room));
  };

  return (
    <div>
      <Grid>
        {items.map((item, index) => (
          <li key={item.id}>
            {item.src && item.state !== "error" ? (
              <Image
                src={item.src}
                alt={item.alt}
                width={240}
                height={180}
                loading="lazy"
                unoptimized
              />
            ) : item.state === "error" ? null : (
              <Skeleton h="100%" r={0} />
            )}
            {item.state === "uploading" && (
              <span
                role="progressbar"
                aria-label={fr.uploader.uploading}
                aria-valuenow={item.progress ?? 0}
                aria-valuemin={0}
                aria-valuemax={100}
                style={{ width: `${item.progress ?? 0}%` }}
              />
            )}
            {item.state === "error" && (
              <span className="failed" role="alert">
                <Icon name="alert" size={16} />
                {fr.uploader.failed}
              </span>
            )}
            {index === 0 && item.state !== "error" && (
              <span className="cover">{fr.uploader.cover}</span>
            )}
            <span className="remove">
              <IconButton
                icon="x"
                label={fr.uploader.remove(index + 1)}
                raised
                onClick={() => onRemove(item.id)}
              />
            </span>
          </li>
        ))}
      </Grid>
      <input
        ref={input}
        id={inputId}
        type="file"
        hidden
        multiple
        accept={ACCEPTED_PHOTO_TYPES.join(",")}
        onChange={handleChange}
      />
      <Button
        variant="secondary"
        icon="upload"
        disabled={full}
        onClick={() => input.current?.click()}
        style={{ marginTop: v("space-4") }}
      >
        {fr.uploader.add}
      </Button>
      {rejection && (
        <Rejection role="alert">
          <Icon name="alert" size={16} />
          {rejection === "type" ? fr.uploader.rejectedType : fr.uploader.rejectedSize}
        </Rejection>
      )}
      <Hint>
        {fr.uploader.formats} {fr.uploader.count(items.length, max)}
      </Hint>
    </div>
  );
}
