import { describe, expect, it } from "vitest";
import { MAX_PHOTO_BYTES, checkPhotoFile } from "./photo-limits";

describe("checkPhotoFile", () => {
  it("accepte une photo JPEG, PNG ou WebP de moins de 10 Mo", () => {
    expect(checkPhotoFile({ type: "image/jpeg", size: 2_000_000 })).toBe(true);
    expect(checkPhotoFile({ type: "image/png", size: 1 })).toBe(true);
    expect(checkPhotoFile({ type: "image/webp", size: MAX_PHOTO_BYTES })).toBe(true);
  });
  it("refuse un autre format", () => {
    expect(checkPhotoFile({ type: "image/gif", size: 1000 })).toBe("type");
    expect(checkPhotoFile({ type: "application/pdf", size: 1000 })).toBe("type");
  });
  it("refuse un fichier de plus de 10 Mo", () => {
    expect(checkPhotoFile({ type: "image/jpeg", size: MAX_PHOTO_BYTES + 1 })).toBe("size");
  });
});
