import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BrandThemeProvider } from "./BrandThemeProvider";

const render = (primaryColor: string | null) =>
  renderToStaticMarkup(
    <BrandThemeProvider primaryColor={primaryColor}>
      <p>contenu</p>
    </BrandThemeProvider>,
  );

describe("BrandThemeProvider", () => {
  it("enveloppe le contenu dans la marque de l'agence", () => {
    const html = render("#1F5C4D");
    expect(html).toContain('class="dia-brand-1f5c4d"');
    expect(html).toContain("--brand:#1F5C4D");
    expect(html).toContain("<p>contenu</p>");
  });
  it("laisse la marque de DIA sans couleur d'agence", () => {
    expect(render(null)).toBe("<p>contenu</p>");
  });
  it("ignore une couleur illisible plutôt que de casser le site", () => {
    expect(render("#FFD700")).toBe("<p>contenu</p>");
    expect(render("n'importe quoi")).toBe("<p>contenu</p>");
  });
});
