"use client";

import { styled } from "@mui/material/styles";
import { v } from "@/theme/vars";

const CONTENT_MAX_PX = 1200; // design-system.md §Space : largeur de contenu maximale

/** Colonne de contenu : gouttière mobile `space-5`, tablette et plus `space-6`, 1200 px au plus. */
export const Page = styled("div")(({ theme }) => ({
  width: "100%",
  maxWidth: CONTENT_MAX_PX,
  margin: "0 auto",
  padding: `${theme.spacing(6)} ${theme.spacing(5)} ${theme.spacing(12)}`,
  [theme.breakpoints.up("sm")]: { paddingTop: theme.spacing(8), paddingInline: theme.spacing(6) },
  color: v("ink"),
  display: "grid",
  alignContent: "start",
  gap: theme.spacing(6),
  "& p": { margin: 0 },
  "& h1": { ...theme.typography.displayLg, margin: 0 },
}));

/** Page de liste : titre, outils, résultats espacés de `space-5`. */
export const PageStack = Page;

/** Groupe titre + sous-titre d'une page : un seul bloc de lecture avant les résultats. */
export const PageIntro = styled("header")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(2),
  "& p": { ...theme.typography.bodyLg, color: v("ink-muted") },
}));

/** En-tête d'une fiche : titre, prix et statut menés par le même bloc. */
export const DetailIntro = styled("header")(({ theme }) => ({
  gridArea: "intro",
  display: "grid",
  gap: theme.spacing(2),
  alignContent: "start",
  "& h1": { ...theme.typography.displayLg, margin: 0 },
  "& .meta": { ...theme.typography.bodySm, color: v("ink-muted") },
  "& .flags": { display: "flex", flexWrap: "wrap", gap: theme.spacing(2), alignItems: "center" },
  "& .hint": { ...theme.typography.bodySm, color: v("ink-muted") },
}));

/** Une colonne à 360 px, deux dès 720 px, trois dès 1024 px : les cartes ne défilent jamais en travers. */
export const CardGrid = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  gridTemplateColumns: "minmax(0, 1fr)",
  [theme.breakpoints.up("sm")]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: theme.spacing(6),
  },
}));

/** Un bien mis en avant seul : une grande carte pleine largeur au lieu d'une colonne vide. */
export const SpotlightGrid = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
}));

/** Fiche d'un bien : les photos, puis le titre, les détails et le panneau d'action collant. */
export const DetailLayout = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateAreas: '"intro" "aside" "main"',
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "minmax(0, 1fr) minmax(18rem, 22rem)",
    gridTemplateAreas: '"intro aside" "main aside"',
    columnGap: theme.spacing(10),
    alignItems: "start",
  },
}));

/** Panneau latéral de la fiche : actions et contact, sous le pouce sur mobile. */
export const DetailAside = styled("aside")(({ theme }) => ({
  gridArea: "aside",
  display: "grid",
  gap: theme.spacing(5),
  padding: theme.spacing(5),
  borderRadius: v("radius-xl"),
  background: v("surface-raised"),
  border: `1px solid ${v("line")}`,
  boxShadow: v("shadow-2"),
  [theme.breakpoints.up("sm")]: { padding: theme.spacing(6) },
  [theme.breakpoints.up("lg")]: { position: "sticky", top: theme.spacing(20) },
  // Boutons pleine largeur : une colonne d'actions nette, des cibles faciles au pouce.
  "& [data-variant]": { width: "100%", justifyContent: "center" },
  "& strong": { ...theme.typography.titleSm },
}));

export const DetailMain = styled("div")(({ theme }) => ({
  gridArea: "main",
  display: "grid",
  gap: theme.spacing(8),
  alignContent: "start",
  minWidth: 0,
  // Un filet entre les rubriques de la fiche : chaque bloc se lit d'un coup d'œil.
  "&& > section + section": {
    marginTop: 0,
    paddingTop: theme.spacing(8),
    borderTop: `1px solid ${v("line")}`,
  },
  "& p": { ...theme.typography.body, maxWidth: "65ch" },
}));

/** Repère de quartier sous la description : une ligne à icône, sans adresse exacte. */
export const Landmark = styled("p")(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(2),
  alignItems: "start",
  color: v("ink-muted"),
  "& svg": { flexShrink: 0, marginTop: theme.spacing(0.5) },
}));

/** Texte de confiance ou d'aide dans un panneau latéral. */
export const TrustText = styled("p")(({ theme }) => ({
  ...theme.typography.bodySm,
  color: v("ink-muted"),
}));

/** Bloc d'identité dans un panneau latéral (agence, coordonnées). */
export const AsideBlock = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(3),
  paddingTop: theme.spacing(4),
  borderTop: `1px solid ${v("line")}`,
}));

/** Formulaire public en deux colonnes : saisie à gauche, récapitulatif du bien à droite. */
export const SplitLayout = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  gridTemplateColumns: "minmax(0, 1fr)",
  alignItems: "start",
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "minmax(0, 40rem) minmax(16rem, 21rem)",
    justifyContent: "space-between",
    gap: theme.spacing(8),
  },
}));

/** Colonne de saisie d'un formulaire public : le formulaire remplit sa colonne. */
export const FormBlock = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(6),
  alignContent: "start",
  minWidth: 0,
  "& form": { maxWidth: "100%" },
}));

/** Récapitulatif du bien à côté du formulaire public. */
export const SideCard = styled("aside")(({ theme }) => ({
  overflow: "hidden",
  borderRadius: v("radius-xl"),
  border: `1px solid ${v("line")}`,
  background: v("surface-raised"),
  boxShadow: v("shadow-2"),
  [theme.breakpoints.up("lg")]: { position: "sticky", top: theme.spacing(20) },
  "& .photo": { aspectRatio: "16 / 10", background: v("surface-200") },
  "& .photo img": { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  "& .body": {
    display: "grid",
    gap: theme.spacing(4),
    padding: theme.spacing(5),
    [theme.breakpoints.up("sm")]: { padding: theme.spacing(6) },
  },
  "& h2": { ...theme.typography.titleMd, margin: 0 },
  "& .meta": { ...theme.typography.bodySm, color: v("ink-muted") },
  "& [data-variant]": { width: "100%", justifyContent: "center" },
  "& strong": { ...theme.typography.titleSm },
}));

/** Engagements de l'agence sous le titre d'un formulaire : une ligne cochée par promesse. */
export const Reassurance = styled("ul")(({ theme }) => ({
  ...theme.typography.body,
  display: "grid",
  gap: theme.spacing(2),
  margin: `${theme.spacing(2)} 0 0`,
  padding: 0,
  listStyle: "none",
  "& li": { display: "flex", gap: theme.spacing(2), alignItems: "start" },
  "& svg": { flexShrink: 0, marginTop: theme.spacing(0.5), color: v("positive") },
}));

/** Prix de la fiche : famille `display`, chiffres tabulaires (design-system.md §Type). */
export const PriceText = styled("p")(({ theme }) => ({ ...theme.typography.priceLg, margin: 0 }));

/** Rangée d'actions : elle passe à la ligne plutôt que de déborder à 360 px. */
export const Actions = styled("div")(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing(3),
}));

/** Note discrète d'un formulaire (champs obligatoires, précision). */
export const FormNote = styled("p")(({ theme }) => ({
  ...theme.typography.bodySm,
  color: v("ink-muted"),
}));

/** Sortie de secours d'un formulaire ou d'une confirmation : contacter l'agence directement. */
export const HelpBlock = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(3),
  paddingTop: theme.spacing(5),
  borderTop: `1px solid ${v("line")}`,
  "& > p": { ...theme.typography.bodySm, color: v("ink-muted") },
}));

/** Photos pleine largeur, l'une sous l'autre : le rapport de chaque image est gardé (P-04). */
export const PhotoColumn = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  "& img": { width: "100%", height: "auto", borderRadius: theme.shape.borderRadius },
}));
