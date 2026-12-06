import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AuthCard } from "./AuthCard";
import { ChecklistCard } from "./ChecklistCard";
import { CopyField } from "./CopyField";
import { DeadlineTag, deadlineLabel, deadlineTone } from "./DeadlineTag";
import { FormActions } from "./FormActions";
import { FormSection } from "./FormSection";
import { LegalPage } from "./LegalPage";
import { NotificationItem } from "./NotificationItem";
import { ReasonChooser } from "./ReasonChooser";
import { ReorderList, moveItem } from "./ReorderList";
import { SystemPage } from "./SystemPage";
import { Toast } from "./Toast";
import { VisitModeChooser } from "./VisitModeChooser";
import { VisitSummary } from "./VisitSummary";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Toast", () => {
  it("annonce le message avec une icône pour un ton positif", () => {
    const out = html(<Toast tone="positive">Bien publié</Toast>);
    expect(out).toContain('role="status"');
    expect(out).toContain("Bien publié");
    expect(out).toContain("<svg");
  });
  it("n'a pas d'icône au ton neutre", () => {
    expect(html(<Toast>Enregistré</Toast>)).not.toContain("<svg");
  });
});

describe("ReasonChooser et VisitModeChooser", () => {
  it("rend des boutons radio d'un même groupe, un seul coché", () => {
    const out = html(
      <ReasonChooser
        legend="Motif"
        name="reason"
        defaultValue="sold"
        options={[
          { value: "sold", label: "Vendu" },
          { value: "other", label: "Autre", hint: "Précisez" },
        ]}
      />,
    );
    expect(out.match(/type="radio"/g)).toHaveLength(2);
    expect(out.match(/name="reason"/g)).toHaveLength(2);
    expect(out.match(/checked=""/g)).toHaveLength(1);
    expect(out).toContain("<legend>Motif</legend>");
  });
  it("marque la visite payante « Bientôt » et la désactive", () => {
    const out = html(<VisitModeChooser legend="Visite" value="free" />);
    expect(out).toContain("Visite payante en ligne (Bientôt)");
    expect(out.match(/disabled=""/g)).toHaveLength(1);
    expect(out).toContain("Visite gratuite sur demande");
  });
});

describe("CopyField", () => {
  it("montre la valeur en lecture seule avec son libellé et un bouton Copier", () => {
    const out = html(<CopyField label="Lien du site" value="https://demo.example/biens" />);
    expect(out).toContain('readOnly=""');
    expect(out).toContain("https://demo.example/biens");
    expect(out).toContain("Copier");
  });
});

describe("DeadlineTag", () => {
  it("dit l'urgence en texte", () => {
    expect(deadlineLabel(-3)).toBe("En retard de 3 jours");
    expect(deadlineLabel(-1)).toBe("En retard de 1 jour");
    expect(deadlineLabel(0)).toBe("Aujourd'hui");
    expect(deadlineLabel(1)).toBe("Demain");
    expect(deadlineLabel(5)).toBe("Dans 5 jours");
  });
  it("choisit le ton : négatif en retard ou aujourd'hui, attention sous 3 jours, neutre au-delà", () => {
    expect(deadlineTone(-2)).toBe("negative");
    expect(deadlineTone(0)).toBe("negative");
    expect(deadlineTone(3)).toBe("attention");
    expect(deadlineTone(4)).toBe("neutral");
  });
  it("rend le texte dans une pastille avec icône pour un retard", () => {
    const out = html(<DeadlineTag days={-3} />);
    expect(out).toContain("En retard de 3 jours");
    expect(out).toContain("<svg");
  });
});

describe("NotificationItem et ChecklistCard", () => {
  it("écrit « Non lue » quand la notification n'est pas lue", () => {
    const unread = html(
      <ul>
        <NotificationItem title="Nouvelle demande" time="14 h 30" unread />
      </ul>,
    );
    expect(unread).toContain("Non lue");
    expect(
      html(
        <ul>
          <NotificationItem title="Nouvelle demande" time="14 h 30" />
        </ul>,
      ),
    ).not.toContain("Non lue");
  });
  it("écrit le compte des étapes faites et lie chaque étape à son écran", () => {
    const out = html(
      <ChecklistCard
        title="Premiers pas"
        items={[
          { id: "logo", label: "Ajouter le logo", done: true, href: "/reglages/marque" },
          { id: "bien", label: "Publier un bien", href: "/biens/nouveau" },
        ]}
      />,
    );
    expect(out).toContain("1 sur 2");
    expect(out).toContain('href="/biens/nouveau"');
    expect(out).toContain("Fait");
  });
});

describe("VisitSummary", () => {
  const labels = { date: "Date", time: "Heure", agent: "Agent", reference: "Réf." };
  it("montre le statut en mot, les trois blocs de lecture et la référence", () => {
    const out = html(
      <VisitSummary
        property="Villa 4 chambres"
        district="Adidogomé"
        date="05/12/2026"
        time="14 h 30"
        agent="Kossi Amegah"
        reference="DHA-0001"
        status="Confirmée"
        statusTone="positive"
        labels={labels}
      />,
    );
    expect(out).toContain("Confirmée");
    expect(out).toContain("05/12/2026");
    expect(out).toContain("14 h 30");
    expect(out).toContain("Kossi Amegah");
    expect(out).toContain("Réf. DHA-0001");
    expect(out).toContain("<pattern");
  });
});

describe("FormSection et FormActions", () => {
  it("titre la section et garde ses champs", () => {
    const out = html(
      <FormSection title="Prix" description="En FCFA">
        <input name="price" />
      </FormSection>,
    );
    expect(out).toContain("<h2>Prix</h2>");
    expect(out).toContain('name="price"');
  });
  it("affiche « Modifications non enregistrées » quand le formulaire est modifié", () => {
    expect(html(<FormActions primaryLabel="Publier" dirty />)).toContain(
      "Modifications non enregistrées",
    );
  });
  it("désactive le bouton principal pendant l'enregistrement", () => {
    const out = html(<FormActions primaryLabel="Publier" loading />);
    expect(out).toContain("Enregistrement en cours");
    expect(out).toContain('aria-busy="true"');
  });
  it("est collante par défaut et propose une suppression discrète", () => {
    const out = html(<FormActions primaryLabel="Publier" destructiveLabel="Supprimer" />);
    expect(out).toContain('data-sticky="true"');
    expect(out).toContain('data-variant="ghost"');
  });
});

describe("ReorderList", () => {
  it("déplace un élément vers le haut ou le bas, bornes respectées", () => {
    expect(moveItem(["a", "b", "c"], 2, 1)).toEqual(["a", "c", "b"]);
    expect(moveItem(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
    expect(moveItem(["a", "b", "c"], 2, 3)).toEqual(["a", "b", "c"]);
  });
  it("nomme l'élément déplacé dans chaque bouton et désactive les bords", () => {
    const out = html(
      <ReorderList
        items={[
          { id: "1", label: "Salon" },
          { id: "2", label: "Cuisine" },
        ]}
      />,
    );
    expect(out).toContain('aria-label="Monter Cuisine"');
    expect(out).toContain('aria-label="Descendre Salon"');
    expect(out.match(/disabled=""/g)).toHaveLength(2);
  });
});

describe("pages", () => {
  it("garde le formulaire en priorité et le panneau décoratif dans AuthCard", () => {
    const out = html(
      <AuthCard title="Connexion">
        <input name="email" />
      </AuthCard>,
    );
    expect(out).toContain("<h1>Connexion</h1>");
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain('name="email"');
  });
  it("donne un sommaire, la date de mise à jour et un titre par section dans LegalPage", () => {
    const out = html(
      <LegalPage
        title="Mentions légales"
        updated="05/12/2026"
        sections={[
          { id: "editeur", title: "Éditeur", body: "Texte provisoire." },
          { id: "hebergeur", title: "Hébergeur", body: ["Un.", "Deux."] },
        ]}
      />,
    );
    expect(out).toContain('href="#editeur"');
    expect(out).toContain('id="hebergeur"');
    expect(out).toContain("Mis à jour le 05/12/2026");
    expect(out).toContain("Deux.");
  });
  it("dit ce qui s'est passé et offre une sortie dans SystemPage", () => {
    const out = html(
      <SystemPage kind="notfound" code="404" actions={<button>{"Retour à l'accueil"}</button>} />,
    );
    expect(out).toContain("Cette page est introuvable");
    expect(out).toContain("404");
    expect(out).toContain("Retour à l&#x27;accueil");
  });
  it("devient une section quand elle est intégrée à une page", () => {
    expect(html(<SystemPage kind="error" inline actions={<button>Réessayer</button>} />)).toContain(
      "<section",
    );
  });
});
