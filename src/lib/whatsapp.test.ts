import { describe, expect, it } from "vitest";
import { whatsappUrl } from "./whatsapp";

describe("whatsappUrl", () => {
  it("retire le + du numéro E.164", () => {
    expect(whatsappUrl("+22890000000")).toBe("https://wa.me/22890000000");
  });
  it("encode le texte prérempli", () => {
    expect(whatsappUrl("+22890000000", "Bonjour, réf. DHA-0001 ?")).toBe(
      "https://wa.me/22890000000?text=Bonjour%2C%20r%C3%A9f.%20DHA-0001%20%3F",
    );
  });
  it("refuse un numéro qui n'est pas en E.164", () => {
    expect(() => whatsappUrl("90 00 00 00")).toThrow(RangeError);
    expect(() => whatsappUrl("")).toThrow(RangeError);
  });
});
