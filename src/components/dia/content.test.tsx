import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ButtonLink } from "./Button";
import { ContactActions } from "./ContactActions";
import { DescriptionList } from "./DescriptionList";
import { DetailHeader } from "./DetailHeader";
import { FeatureList } from "./FeatureList";
import { PageHeader } from "./PageHeader";
import { PhotoGallery } from "./PhotoGallery";
import { PropertyCard } from "./PropertyCard";
import { StatCard } from "./StatCard";
import { Timeline } from "./Timeline";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const NBSP = " ";

describe("PropertyCard", () => {
  const base = {
    title: "Villa 4 chambres",
    district: "Adidogomé",
    city: "Lomé",
    href: "/biens/DHA-0001/villa",
  };
  it("affiche le prix en FCFA, le titre, le lieu et les repères", () => {
    const out = html(<PropertyCard {...base} price={85000000} beds={4} baths={2} area={220} />);
    expect(out).toContain(`85 000 000${NBSP}FCFA`);
    expect(out).toContain("Villa 4 chambres");
    expect(out).toContain("Adidogomé, Lomé");
    expect(out).toContain("4 chambres");
    expect(out).toContain("2 salles de bain");
    expect(out).toContain("220 m²");
  });
  it("ajoute « / mois » pour une location", () => {
    expect(html(<PropertyCard {...base} price={450000} per="month" />)).toContain("/ mois");
  });
  it("remplace une photo absente par le motif, jamais par une zone vide", () => {
    const out = html(<PropertyCard {...base} price={1000000} />);
    expect(out).toContain("<pattern");
    expect(out).not.toContain("<img");
  });
  it("donne un texte alternatif utile à la photo et la charge en différé", () => {
    const out = html(<PropertyCard {...base} price={1000000} photo="/demo/maison-1-list.webp" />);
    expect(out).toContain('alt="Villa 4 chambres, Adidogomé"');
    expect(out).toContain('loading="lazy"');
  });
  it("est un seul lien vers la fiche", () => {
    expect(html(<PropertyCard {...base} price={1000000} />)).toContain(
      'href="/biens/DHA-0001/villa"',
    );
  });
  it("omet les repères non renseignés", () => {
    expect(html(<PropertyCard {...base} price={1000000} />)).not.toContain("<li");
  });
});

describe("PhotoGallery", () => {
  const photos = [
    { src: "/demo/a.webp", alt: "Salon" },
    { src: "/demo/b.webp", alt: "Cuisine" },
    { src: "/demo/c.webp", alt: "Chambre" },
  ];
  it("rend chaque photo avec son texte alternatif et le bouton du total", () => {
    const out = html(<PhotoGallery photos={photos} total={12} onOpen={() => {}} />);
    expect(out).toContain('alt="Salon"');
    expect(out).toContain('alt="Cuisine"');
    expect(out).toContain("Voir les 12 photos");
  });
  it("retombe sur le motif sans photo", () => {
    expect(html(<PhotoGallery photos={[]} />)).toContain("<pattern");
  });
});

describe("ContactActions", () => {
  it("construit l'appel et le lien WhatsApp depuis des numéros E.164", () => {
    const out = html(
      <ContactActions phone="+22890000000" whatsapp="+22890000001" message="Bonjour" />,
    );
    expect(out).toContain('href="tel:+22890000000"');
    expect(out).toContain('href="https://wa.me/22890000001?text=Bonjour"');
    expect(out).toContain("Appeler");
    expect(out).toContain("Écrire sur WhatsApp");
    expect(out).toContain('rel="noopener noreferrer"');
  });
  it("ne rend rien sans numéro", () => {
    expect(html(<ContactActions />)).toBe("");
  });
  it("refuse un numéro qui n'est pas en E.164", () => {
    expect(() => html(<ContactActions whatsapp="90 00 00 00" />)).toThrow(RangeError);
  });
});

describe("ButtonLink", () => {
  it("est une balise a avec l'apparence d'un bouton", () => {
    const out = html(<ButtonLink href="/biens">Voir</ButtonLink>);
    expect(out).toContain("<a ");
    expect(out).toContain('data-variant="primary"');
  });
});

describe("StatCard", () => {
  it("affiche l'étiquette, la valeur et le contexte", () => {
    const out = html(
      <StatCard label="Demandes à traiter" value={7} hint="Depuis hier" icon="message" />,
    );
    expect(out).toContain("Demandes à traiter");
    expect(out).toContain(">7<");
    expect(out).toContain("Depuis hier");
  });
  it("devient un lien quand il mène à une liste", () => {
    expect(html(<StatCard label="Demandes" value={1} href="/demandes?status=new" />)).toContain(
      'href="/demandes?status=new"',
    );
  });
  it("montre un squelette pendant le chargement, sans valeur", () => {
    const out = html(<StatCard label="Demandes" value={7} loading />);
    expect(out).toContain('aria-busy="true"');
    expect(out).not.toContain(">7<");
  });
});

describe("DescriptionList et FeatureList", () => {
  it("écrit « Non renseigné » pour une valeur vide", () => {
    const out = html(
      <DescriptionList items={[{ label: "Agent" }, { label: "Jour", value: "05/12/2026" }]} />,
    );
    expect(out).toContain("Non renseigné");
    expect(out).toContain("05/12/2026");
  });
  it("barre un équipement absent et l'annonce « non disponible »", () => {
    const out = html(
      <FeatureList items={[{ label: "Garage" }, { label: "Piscine", off: true }]} />,
    );
    expect(out).toContain('data-off="true"');
    expect(out).toContain("non disponible");
    expect(out.match(/non disponible/g)).toHaveLength(1);
  });
});

describe("Timeline", () => {
  it("garde l'ordre reçu et montre auteur et heure", () => {
    const out = html(
      <Timeline
        items={[
          {
            title: "Visite confirmée",
            time: "14 h 30",
            by: "Kossi Amegah",
            tone: "positive",
            icon: "check",
          },
          { title: "Demande reçue", time: "09 h 05" },
        ]}
      />,
    );
    expect(out.indexOf("Visite confirmée")).toBeLessThan(out.indexOf("Demande reçue"));
    expect(out).toContain("14 h 30 · Kossi Amegah");
  });
});

describe("PageHeader et DetailHeader", () => {
  it("porte le titre de page en h1 et le fil d'Ariane, dernier élément non cliquable", () => {
    const out = html(
      <PageHeader
        title="Biens"
        breadcrumb={[{ label: "Accueil", href: "/" }, { label: "Biens" }]}
        actions={<ButtonLink href="/biens/nouveau">Ajouter un bien</ButtonLink>}
      />,
    );
    expect(out).toContain("<h1");
    expect(out).toContain('<a href="/">Accueil</a>');
    expect(out).toContain('aria-current="page"');
    expect(out).toContain("Ajouter un bien");
  });
  it("montre le statut en mot avec une icône, et les repères", () => {
    const out = html(
      <DetailHeader
        title="Demande de visite"
        status={{ tone: "attention", label: "À traiter" }}
        meta={[{ label: "Reçue le", value: "05/12/2026" }]}
        backHref="/demandes"
      />,
    );
    expect(out).toContain("À traiter");
    expect(out).toContain("<svg");
    expect(out).toContain("Reçue le");
    expect(out).toContain('href="/demandes"');
  });
});
