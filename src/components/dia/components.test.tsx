import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { contrastRatio } from "@/theme/contrast";
import { colorEntries } from "@/theme/tokens";
import { Avatar, initials, tintIndex } from "./Avatar";
import { Banner } from "./Banner";
import { Button } from "./Button";
import { Chip } from "./Chip";
import { EmptyState } from "./EmptyState";
import { Icon } from "./Icon";
import { ICON_PATHS } from "./icon-paths";
import { IconButton } from "./IconButton";
import { Motif } from "./Motif";
import { Skeleton } from "./Skeleton";
import { StatusPill, TONE_ICONS } from "./StatusPill";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Icon", () => {
  it("expose chaque SVG de design/icons/", () => {
    const files = readdirSync("design/icons").map((f) => f.replace(".svg", ""));
    expect(Object.keys(ICON_PATHS).sort()).toEqual(files.sort());
  });
  it("est à jour avec design/icons/ (scripts/build-icons.mjs --check)", () => {
    const run = spawnSync("node", ["scripts/build-icons.mjs", "--check"], { encoding: "utf8" });
    expect(run.stderr).toBe("");
    expect(run.status).toBe(0);
  });
  it("masque une icône sans titre et nomme une icône avec titre", () => {
    expect(html(<Icon name="check" />)).toContain('aria-hidden="true"');
    const named = html(<Icon name="check" title="Validé" />);
    expect(named).toContain('aria-label="Validé"');
    expect(named).not.toContain("aria-hidden");
  });
});

describe("Button", () => {
  it("désactive le bouton et signale l'attente pendant le chargement", () => {
    const out = html(<Button loading>Envoyer</Button>);
    expect(out).toContain("disabled");
    expect(out).toContain('aria-busy="true"');
  });
  it("est de type button par défaut et porte sa variante", () => {
    const out = html(<Button variant="accent">Rechercher</Button>);
    expect(out).toContain('type="button"');
    expect(out).toContain('data-variant="accent"');
  });
  it("garde une hauteur d'au moins 44 px, même en taille sm", () => {
    expect(html(<Button size="sm">Voir</Button>)).toContain("min-height:44px");
  });
});

describe("IconButton", () => {
  it("porte un nom accessible", () => {
    expect(html(<IconButton icon="x" label="Fermer" />)).toContain('aria-label="Fermer"');
  });
});

describe("StatusPill", () => {
  it("associe une icône à chaque ton sauf le neutre", () => {
    expect(html(<StatusPill tone="positive">Publié</StatusPill>)).toContain("<svg");
    expect(html(<StatusPill>Brouillon</StatusPill>)).not.toContain("<svg");
    expect(Object.values(TONE_ICONS).filter(Boolean)).toHaveLength(4);
  });
  it("tient 4,5:1 entre texte et fond de chaque ton, dans les deux thèmes", () => {
    const pairs = [
      ["ink-muted", "surface-200"],
      ["brand", "brand-tint"],
      ["positive", "positive-tint"],
      ["attention", "attention-tint"],
      ["negative", "negative-tint"],
    ] as const;
    const byName = new Map(colorEntries.map((e) => [e.name, e]));
    for (const mode of ["light", "dark"] as const) {
      for (const [fg, bg] of pairs) {
        const a = byName.get(fg)!.value[mode];
        const b = byName.get(bg)!.value[mode];
        expect(contrastRatio(a, b), `${fg} sur ${bg} (${mode})`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("Chip", () => {
  it("expose l'état choisi par aria-pressed et par une coche", () => {
    const on = html(<Chip selected>2 chambres</Chip>);
    expect(on).toContain('aria-pressed="true"');
    expect(on).toContain("<svg");
    const off = html(<Chip>2 chambres</Chip>);
    expect(off).toContain('aria-pressed="false"');
    expect(off).not.toContain("<svg");
  });
});

describe("Avatar", () => {
  it("compose deux initiales au plus", () => {
    expect(initials("Kossi Amegah")).toBe("KA");
    expect(initials("  ama ")).toBe("A");
    expect(initials("")).toBe("");
  });
  it("choisit toujours la même teinte pour un nom", () => {
    expect(tintIndex("Kossi Amegah")).toBe(tintIndex("Kossi Amegah"));
  });
  it("nomme la personne et affiche l'état en ligne", () => {
    const out = html(<Avatar name="Kossi Amegah" status="online" />);
    expect(out).toContain('aria-label="Kossi Amegah"');
    expect(out).toContain("KA");
  });
});

describe("Skeleton, Motif, EmptyState, Banner", () => {
  it("masque le squelette aux lecteurs d'écran", () => {
    expect(html(<Skeleton w={120} h={20} />)).toContain('aria-hidden="true"');
  });
  it("donne à chaque motif sa propre trame (identifiants distincts)", () => {
    const out = html(
      <>
        <Motif palette={["var(--a)", "var(--b)", "var(--c)"]} />
        <Motif palette={["var(--x)", "var(--y)", "var(--z)"]} />
      </>,
    );
    const ids = [...out.matchAll(/<pattern id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });
  it("dessine le motif avec la palette donnée", () => {
    const out = html(<Motif variant="quarters" palette={["var(--a)", "var(--b)", "var(--c)"]} />);
    expect(out).toContain("var(--b)");
    expect(out).toContain('aria-hidden="true"');
  });
  it("annonce l'état vide avec sa phrase et son action", () => {
    const out = html(
      <EmptyState
        title="Aucune demande"
        text="Partagez le lien de vos biens."
        action={<Button>Copier le lien</Button>}
      />,
    );
    expect(out).toContain('role="status"');
    expect(out).toContain("Partagez le lien de vos biens.");
    expect(out).toContain("Copier le lien");
  });
  it("traite une bannière négative comme une alerte, avec icône", () => {
    const out = html(
      <Banner tone="negative" title="Échec">
        Réessayez.
      </Banner>,
    );
    expect(out).toContain('role="alert"');
    expect(out).toContain("<svg");
  });
  it("propose une fermeture nommée quand onClose est fourni", () => {
    expect(html(<Banner onClose={() => {}}>Message</Banner>)).toContain('aria-label="Fermer"');
  });
});
