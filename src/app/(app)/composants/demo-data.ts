// Données fictives de la page de test des composants (T-34) : noms, numéros et adresses évidemment
// faux (security.md §Secrets and Environment). Ce ne sont pas des textes d'interface de l'application.
import type { NavItem } from "@/components/dia/NavList";

export const DEMO_BRANDS = [
  { id: "dia", name: "Demo Foncier (marque DIA)", color: null },
  { id: "habitat", name: "Demo Habitat", color: "#1F5C4D" },
  { id: "violet", name: "Agence de test (violet)", color: "#6B2A7F" },
] as const;

export const DEMO_NAV: NavItem[] = [
  { id: "home", label: "Tableau de bord", href: "#home", icon: "home" },
  { id: "properties", label: "Biens", href: "#properties", icon: "building" },
  { id: "requests", label: "Demandes", href: "#requests", icon: "message", badge: 4 },
  { id: "visits", label: "Visites", href: "#visits", icon: "calendar" },
  { id: "contacts", label: "Contacts", href: "#contacts", icon: "user" },
];

export const DEMO_PROPERTY = {
  title: "Villa de 4 chambres avec jardin",
  district: "Adidogomé",
  city: "Lomé",
  href: "#fiche",
};

export const DEMO_ROWS = [
  {
    id: 1,
    title: "Villa de 4 chambres",
    district: "Adidogomé",
    price: "85 000 000 FCFA",
    status: "Publié",
  },
  {
    id: 2,
    title: "Appartement de 2 chambres",
    district: "Tokoin",
    price: "450 000 FCFA / mois",
    status: "Brouillon",
  },
  {
    id: 3,
    title: "Terrain de 600 m²",
    district: "Agoè",
    price: "12 000 000 FCFA",
    status: "Réservé",
  },
];

export const DEMO_PHOTO_SHORT = "Salon de la villa";

export const DEMO_AGENT = "Kossi Amegah (démo)";
export const DEMO_PHONE = "+22890000001";
export const DEMO_WHATSAPP = "+22890000001";

export const DEMO_PASSWORD_WEAK = "abc";
export const DEMO_PASSWORD_STRONG = "Harmattan9";

export const DEMO_LEGAL = [
  {
    id: "editeur",
    title: "Éditeur du site",
    body: "Texte provisoire de démonstration, à remplacer après validation par un juriste.",
  },
  {
    id: "hebergement",
    title: "Hébergement",
    body: ["Premier paragraphe de démonstration.", "Second paragraphe de démonstration."],
  },
];
