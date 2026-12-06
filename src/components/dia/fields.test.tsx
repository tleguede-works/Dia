import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Checkbox } from "./Checkbox";
import { PasswordField } from "./PasswordField";
import { SearchField } from "./SearchField";
import { Select } from "./Select";
import { Switch } from "./Switch";
import { TextField } from "./TextField";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("TextField", () => {
  it("relie le libellé visible au champ", () => {
    const out = html(<TextField label="Nom" />);
    const id = /<label[^>]*for="([^"]+)"/.exec(out)?.[1];
    expect(id).toBeTruthy();
    expect(out).toContain(`id="${id}"`);
  });
  it("relie l'erreur au champ, avec icône et annonce", () => {
    const out = html(<TextField label="E-mail" error="Cette adresse e-mail est incomplète." />);
    expect(out).toContain('aria-invalid="true"');
    expect(out).toContain("aria-describedby");
    expect(out).toContain('role="alert"');
    expect(out).toContain("<svg");
  });
  it("affiche l'aide quand il n'y a pas d'erreur, et l'erreur seule sinon", () => {
    expect(html(<TextField label="Nom" hint="Tel qu'il apparaît" />)).toContain(
      "Tel qu&#x27;il apparaît",
    );
    const both = html(<TextField label="Nom" hint="Aide" error="Erreur" />);
    expect(both).toContain("Erreur");
    expect(both).not.toContain("Aide");
  });
  it("rend un champ multiligne en textarea", () => {
    expect(html(<TextField label="Message" multiline />)).toContain("<textarea");
  });
});

describe("Select", () => {
  it("accepte des chaînes et des paires valeur/libellé", () => {
    const out = html(<Select label="Ville" options={["Lomé", { value: "kara", label: "Kara" }]} />);
    expect(out).toContain('<option value="Lomé">Lomé</option>');
    expect(out).toContain('<option value="kara">Kara</option>');
  });
});

describe("Checkbox et Switch", () => {
  it("rend une case à cocher native avec son libellé", () => {
    const out = html(<Checkbox label="Garage" defaultChecked />);
    expect(out).toContain('type="checkbox"');
    expect(out).toContain("Garage");
  });
  it("expose l'interrupteur par role=switch et aria-checked", () => {
    const on = html(<Switch label="Notifications" defaultChecked />);
    expect(on).toContain('role="switch"');
    expect(on).toContain('aria-checked="true"');
    expect(html(<Switch label="Notifications" />)).toContain('aria-checked="false"');
  });
});

describe("PasswordField", () => {
  it("masque le mot de passe et nomme le bouton d'affichage", () => {
    const out = html(<PasswordField />);
    expect(out).toContain('type="password"');
    expect(out).toContain('aria-label="Afficher le mot de passe"');
    expect(out).toContain('aria-pressed="false"');
  });
  it("affiche d'emblée les règles, chaque règle respectée porte une coche", () => {
    const empty = html(<PasswordField showRules />);
    expect(empty).toContain("Au moins 8 caractères");
    expect(empty).toContain('data-ok="false"');
    const strong = html(<PasswordField showRules value="Harmattan9" />);
    expect(strong).not.toContain('data-ok="false"');
  });
});

describe("SearchField", () => {
  it("est une zone de recherche nommée, sans bouton d'effacement à vide", () => {
    const empty = html(<SearchField placeholder="Chercher un bien" />);
    expect(empty).toContain('role="search"');
    expect(empty).not.toContain("Effacer la recherche");
  });
  it("propose d'effacer quand il y a du texte", () => {
    expect(html(<SearchField value="Tokoin" />)).toContain("Effacer la recherche");
  });
});
