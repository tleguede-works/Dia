"use client";

import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { fr } from "@/i18n/fr";
import type { AppError } from "@/lib/errors";
import { v } from "@/theme/vars";

/** Formulaire du back-office : un panneau lisible, une colonne, mêmes écarts partout. */
export const BackOfficeForm = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  width: "100%",
  maxWidth: "46rem",
  padding: theme.spacing(5),
  borderRadius: v("radius-lg"),
  border: `1px solid ${v("line")}`,
  background: v("surface-raised"),
  boxShadow: v("shadow-1"),
  color: v("ink"),
  [theme.breakpoints.up("sm")]: { padding: theme.spacing(8) },
  // Le bouton d'envoi ferme le panneau : aligné à droite dès 600 px, pleine largeur sur
  // téléphone (sous le pouce).
  "& > button[type='submit']:last-child": {
    marginTop: theme.spacing(2),
    [theme.breakpoints.up("sm")]: { justifySelf: "end", minWidth: "14rem" },
  },
}));

/** Deux champs côte à côte dès 720 px (jour et heure). */
export const BackOfficeRow = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  gridTemplateColumns: "1fr",
  "@media (min-width: 720px)": { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
}));

/** Groupe de champs titré : un formulaire long se lit par blocs (marque, coordonnées…). */
export const BackOfficeFieldset = styled("fieldset")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(4),
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 0,
  "& + &": { paddingTop: theme.spacing(6), borderTop: `1px solid ${v("line")}` },
  "& legend": {
    ...theme.typography.titleSm,
    padding: 0,
    marginBottom: theme.spacing(4),
    float: "left",
    width: "100%",
  },
}));

export type FormDuplicate = { href: string; title: string; label: string };

export type FormFeedbackProps = {
  notice: string | null;
  failure: string | null;
  backHref: string;
  /** Numéro déjà connu : lien vers la fiche existante (H.5). */
  duplicate?: FormDuplicate | null;
};

/** Messages d'un formulaire : succès de démonstration, doublon, échec. */
export function FormFeedback({ notice, failure, backHref, duplicate }: FormFeedbackProps) {
  return (
    <>
      {notice && (
        <Banner
          tone="positive"
          action={
            <ButtonLink href={backHref} variant="secondary">
              {fr.bo.common.back}
            </ButtonLink>
          }
        >
          {notice}
        </Banner>
      )}
      {duplicate && (
        <Banner
          tone="attention"
          title={duplicate.title}
          action={
            <ButtonLink href={duplicate.href} variant="secondary">
              {duplicate.label}
            </ButtonLink>
          }
        />
      )}
      {failure && <Banner tone="negative">{failure}</Banner>}
    </>
  );
}

/** Message global d'un échec, sans exposer l'erreur brute du service. */
export function failureMessage(
  error: AppError,
  forbiddenText: string,
  conflictText?: string,
): string {
  if (error.kind === "forbidden") return forbiddenText;
  if (error.kind === "conflict" && conflictText) return conflictText;
  return fr.bo.common.failure;
}
