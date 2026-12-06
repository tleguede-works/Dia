import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fr } from "@/i18n/fr";
import { FiltersDrawer } from "./FiltersDrawer";
import { Menu } from "./Menu";
import { Pagination, visiblePages } from "./Pagination";
import { SegmentedControl } from "./SegmentedControl";
import { Sheet } from "./Sheet";
import { Stepper } from "./Stepper";
import { Tabs } from "./Tabs";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Tabs", () => {
  const items = [
    { id: "new", label: "Nouvelles", count: 3 },
    { id: "done", label: "Traitées" },
  ];
  it("marque l'onglet actif et laisse les autres hors de l'ordre de tabulation", () => {
    const out = html(<Tabs items={items} value="done" label="Demandes" />);
    expect(out).toContain('role="tablist"');
    expect(out).toContain('aria-label="Demandes"');
    expect(out.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(out.match(/tabindex="-1"/g)).toHaveLength(1);
  });
  it("affiche le compteur facultatif", () => {
    expect(html(<Tabs items={items} label="Demandes" />)).toContain(">3<");
  });
});

describe("SegmentedControl", () => {
  it("expose un groupe de boutons radio dont un seul est coché", () => {
    const out = html(
      <SegmentedControl
        label="Affichage"
        value="list"
        items={[
          { id: "grid", label: "Grille", icon: "grid" },
          { id: "list", label: "Liste", icon: "list" },
        ]}
      />,
    );
    expect(out).toContain('role="radiogroup"');
    expect(out.match(/aria-checked="true"/g)).toHaveLength(1);
  });
});

describe("Pagination", () => {
  it("annonce la plage « 1–20 sur 187 » et marque la page courante", () => {
    const out = html(<Pagination page={1} total={187} pageSize={20} />);
    expect(out).toContain("1–20 sur 187");
    expect(out).toContain('aria-current="page"');
  });
  it("calcule la dernière plage sans dépasser le total", () => {
    expect(html(<Pagination page={10} total={187} pageSize={20} />)).toContain("181–187 sur 187");
  });
  it("désactive précédent sur la première page et suivant sur la dernière", () => {
    const first = html(<Pagination page={1} total={50} pageSize={20} />);
    expect(first).toMatch(/<button[^>]*(?=[^>]*disabled)(?=[^>]*Page précédente)[^>]*>/);
    expect(first).not.toMatch(/<button[^>]*(?=[^>]*disabled)(?=[^>]*Page suivante)[^>]*>/);
    const last = html(<Pagination page={3} total={50} pageSize={20} />);
    expect(last).toMatch(/<button[^>]*(?=[^>]*disabled)(?=[^>]*Page suivante)[^>]*>/);
  });
  it("affiche 0–0 sur 0 quand la liste est vide", () => {
    expect(html(<Pagination page={1} total={0} pageSize={20} />)).toContain("0–0 sur 0");
  });
  it("garde la première, la dernière, la courante et ses voisines", () => {
    expect(visiblePages(5, 10)).toEqual([1, 4, 5, 6, 10]);
    expect(visiblePages(1, 2)).toEqual([1, 2]);
    expect(visiblePages(1, 1)).toEqual([1]);
  });
});

describe("Stepper", () => {
  it("montre une coche aux étapes passées et marque l'étape en cours", () => {
    const out = html(<Stepper steps={["Bien", "Vous", "Envoi"]} current={1} />);
    expect(out.match(/data-state="done"/g)).toHaveLength(1);
    expect(out).toContain('aria-current="step"');
    expect(out).toContain("Étape 2 sur 3 : Vous");
  });
});

describe("Sheet, FiltersDrawer, Menu", () => {
  it("ne rend rien tant que la feuille est fermée", () => {
    expect(html(<Sheet open={false} title="Filtres" onClose={() => {}} />)).toBe("");
  });
  it("accorde le nombre de résultats au singulier et au pluriel", () => {
    expect(fr.filters.apply(1)).toBe("Afficher 1 résultat");
    expect(fr.filters.apply(128)).toBe("Afficher 128 résultats");
    expect(
      html(
        <FiltersDrawer
          open={false}
          count={3}
          onApply={() => {}}
          onClear={() => {}}
          onClose={() => {}}
        />,
      ),
    ).toBe("");
  });
  it("rend un déclencheur nommé qui annonce un menu", () => {
    const out = html(
      <Menu items={[{ label: "Archiver", onSelect: () => {} }]} label="Actions du bien" />,
    );
    expect(out).toContain('aria-label="Actions du bien"');
    expect(out).toContain('aria-haspopup="menu"');
  });
});
