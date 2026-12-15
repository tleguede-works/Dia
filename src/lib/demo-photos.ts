import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DEMO_DIR = join(process.cwd(), "public", "demo");

export type DemoPhotoVariants = { list: string; detail: string; og: string };

/** Vrai dès qu'au moins une photo de démonstration existe dans public/demo/. */
export function hasDemoPhotos(): boolean {
  return existsSync(DEMO_DIR) && readdirSync(DEMO_DIR).some((f) => /\.(webp|jpg)$/.test(f));
}

/** Chemins des trois variantes d'un emplacement `{type}-{position}` de public/demo/. */
export function demoPhotoVariants(type: string, position: number): DemoPhotoVariants {
  const base = `/demo/${type}-${position}`;
  return {
    list: `${base}-list.webp`,
    detail: `${base}-detail.webp`,
    og: `${base}-og.jpg`,
  };
}
