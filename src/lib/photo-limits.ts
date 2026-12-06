// H.4 : règles des photos d'un bien, partagées par le sélecteur (PhotoUploader), la réduction dans
// le navigateur et la Server Action d'envoi.
export const MAX_PHOTOS_PER_PROPERTY = 30;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type PhotoRejection = "type" | "size";

/** Vrai quand le fichier est accepté ; sinon la raison du refus. */
export function checkPhotoFile(file: { type: string; size: number }): true | PhotoRejection {
  if (!(ACCEPTED_PHOTO_TYPES as readonly string[]).includes(file.type)) return "type";
  if (file.size > MAX_PHOTO_BYTES) return "size";
  return true;
}
