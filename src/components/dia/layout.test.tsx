import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BottomBar } from "./BottomBar";
import { DataTable } from "./DataTable";
import { Hero } from "./Hero";
import type { NavItem } from "./NavList";
import { PhotoUploader } from "./PhotoUploader";
import { SettingsNav } from "./SettingsNav";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { Sidebar, SIDEBAR_MAX_ITEMS } from "./Sidebar";
import { TopBar } from "./TopBar";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const items: NavItem[] = [
  { id: "home", label: "Tableau de bord", href: "/a/tableau", icon: "home" },
  { id: "requests", label: "Demandes", href: "/a/demandes", icon: "message", badge: 4 },
];

describe("navigation", () => {
  it("marque l'entrée active par aria-current et affiche le badge", () => {
    const out = html(<Sidebar items={items} active="requests" />);
    expect(out.match(/aria-current="page"/g)).toHaveLength(1);
    expect(out).toContain('class="badge"');
    expect(out).toContain(">4<");
    expect(out).toContain('aria-label="Navigation principale"');
  });
  it("limite la barre latérale à sept destinations", () => {
    const many = Array.from({ length: 10 }, (_, i) => ({
      id: `i${i}`,
      label: `Entrée ${i}`,
      href: `/${i}`,
    }));
    expect(html(<Sidebar items={many} />).match(/<li/g)).toHaveLength(SIDEBAR_MAX_ITEMS);
  });
  it("rend les réglages comme une navigation nommée", () => {
    expect(html(<SettingsNav items={items} />)).toContain('aria-label="Réglages"');
  });
  it("limite la barre basse à cinq destinations et garde le libellé de chaque onglet", () => {
    const many = Array.from({ length: 7 }, (_, i) => ({
      id: `i${i}`,
      label: `Onglet ${i}`,
      href: `/${i}`,
      icon: "home" as const,
    }));
    const out = html(<BottomBar items={many} active="i0" />);
    expect(out.match(/<li/g)).toHaveLength(5);
    expect(out).toContain("Onglet 0");
  });
  it("affiche le titre et la barre de titre", () => {
    const out = html(<TopBar title="Biens" subtitle="Demo Habitat" />);
    expect(out).toContain("Biens");
    expect(out).toContain("Demo Habitat");
  });
});

describe("SiteHeader, SiteFooter, Hero", () => {
  it("garde le nom de l'agence dans l'en-tête et un menu nommé pour mobile", () => {
    const out = html(<SiteHeader brand="Demo Habitat" items={items} active="home" />);
    expect(out).toContain("Demo Habitat");
    expect(out).toContain('aria-label="Ouvrir le menu"');
  });
  it("n'affiche pas de bouton menu sans navigation", () => {
    expect(html(<SiteHeader brand="Demo Habitat" />)).not.toContain("Ouvrir le menu");
  });
  it("garde les liens légaux et la mention DIA dans le pied de page", () => {
    const out = html(
      <SiteFooter
        brand="Demo Habitat"
        links={[
          { label: "Mentions légales", href: "/mentions-legales" },
          { label: "Confidentialité", href: "/confidentialite" },
        ]}
      />,
    );
    expect(out).toContain("Mentions légales");
    expect(out).toContain("Confidentialité");
    expect(out).toContain("Propulsée par DIA");
  });
  it("porte le titre de l'accueil en h1 avec un seul appel à l'action", () => {
    const out = html(
      <Hero eyebrow="Lomé" title="Trouvez votre logement" text="Des biens vérifiés.">
        <button>Rechercher</button>
      </Hero>,
    );
    expect(out).toContain("<h1");
    expect(out).toContain("Rechercher");
  });
});

describe("DataTable", () => {
  type Row = { id: number; title: string; price: string; photo?: string };
  const columns = [
    { key: "title", label: "Bien" },
    { key: "price", label: "Prix", align: "right" as const, num: true },
  ];
  const rows: Row[] = [
    { id: 1, title: "Villa à Adidogomé", price: "85 000 000 FCFA", photo: "/demo/v-1-list.webp" },
    { id: 2, title: "Terrain à Agoè", price: "12 000 000 FCFA" },
  ];
  it("garde un titre accessible, des en-têtes de colonne et un libellé par cellule", () => {
    const out = html(<DataTable columns={columns} rows={rows} caption="Liste des biens" />);
    expect(out).toContain("<caption>Liste des biens</caption>");
    expect(out).toContain('scope="col"');
    expect(out).toContain('data-label="Prix"');
    expect(out).toContain('data-num="true"');
  });
  it("ajoute la colonne image, avec le motif quand la photo manque", () => {
    const out = html(<DataTable columns={columns} rows={rows} caption="Biens" photo />);
    expect(out).toContain("/demo/v-1-list.webp");
    expect(out).toContain("<pattern");
  });
  it("pose le lien de la ligne sur sa première cellule", () => {
    const out = html(
      <DataTable columns={columns} rows={rows} caption="Biens" rowHref={(r) => `/biens/${r.id}`} />,
    );
    expect(out).toContain('<a class="cell-link" href="/biens/1">Villa à Adidogomé</a>');
    expect(out.match(/<a class="cell-link"/g)).toHaveLength(2);
  });
  it("utilise render pour une cellule personnalisée", () => {
    const out = html(
      <DataTable
        caption="Biens"
        rows={rows}
        columns={[
          {
            key: "title",
            label: "Bien",
            render: (r: Row) => <strong>{r.title.toUpperCase()}</strong>,
          },
        ]}
      />,
    );
    expect(out).toContain("<strong>VILLA À ADIDOGOMÉ</strong>");
  });
});

describe("PhotoUploader", () => {
  const photos = [
    { id: 1, src: "/demo/a.webp", alt: "Salon" },
    { id: 2, src: "/demo/b.webp", alt: "Cuisine" },
  ];
  it("signale la première photo comme principale et nomme chaque bouton de retrait", () => {
    const out = html(<PhotoUploader items={photos} onAdd={() => {}} onRemove={() => {}} />);
    expect(out.match(/Photo principale/g)).toHaveLength(1);
    expect(out).toContain('aria-label="Retirer la photo 2"');
  });
  it("indique formats, poids et compteur sous la grille", () => {
    const out = html(<PhotoUploader items={photos} onAdd={() => {}} onRemove={() => {}} />);
    expect(out).toContain("JPEG, PNG ou WebP, 10 Mo au plus par photo.");
    expect(out).toContain("2 sur 30 photos");
  });
  it("dit l'échec en texte et laisse retirer la photo", () => {
    const out = html(
      <PhotoUploader
        items={[{ id: 3, alt: "Salon", state: "error" }]}
        onAdd={() => {}}
        onRemove={() => {}}
      />,
    );
    expect(out).toContain("L&#x27;envoi a échoué");
    expect(out).toContain('role="alert"');
    expect(out).toContain('aria-label="Retirer la photo 1"');
    expect(out).not.toContain("Photo principale");
  });
  it("montre l'avancement d'un envoi en cours", () => {
    const out = html(
      <PhotoUploader
        items={[{ id: 4, alt: "Salon", state: "uploading", progress: 40 }]}
        onAdd={() => {}}
        onRemove={() => {}}
      />,
    );
    expect(out).toContain('aria-valuenow="40"');
  });
  it("désactive l'ajout quand le maximum est atteint", () => {
    const out = html(<PhotoUploader items={photos} max={2} onAdd={() => {}} onRemove={() => {}} />);
    expect(out).toMatch(/<button[^>]*disabled[^>]*>[\s\S]*?Ajouter des photos/);
  });
});
