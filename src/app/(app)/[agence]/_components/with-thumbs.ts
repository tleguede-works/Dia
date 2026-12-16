import { catalogData } from "@/modules/catalog";
import type { Ctx } from "@/modules/platform";

export type WithThumb<Row> = Row & { thumb: string | null };

/** Ajoute à chaque ligne la vignette de son bien : les listes CRM montrent le bien en photo. */
export async function withThumbs<Row extends { propertyId: string }>(
  ctx: Ctx,
  rows: readonly Row[],
): Promise<WithThumb<Row>[]> {
  const photos = await catalogData.getPropertyPhotos(
    ctx,
    rows.map((row) => row.propertyId),
  );
  return rows.map((row) => ({ ...row, thumb: photos[row.propertyId] ?? null }));
}
