"use client";

import { styled } from "@mui/material/styles";
import { Banner } from "@/components/dia/Banner";
import { ButtonLink } from "@/components/dia/Button";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";

/** Formulaire du catalogue : une colonne, même largeur que les autres formulaires. */
export const CatalogForm = styled("form")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(5),
  maxWidth: "36rem",
  color: v("ink"),
}));

export type CatalogFeedbackProps = {
  notice: string | null;
  failure: string | null;
  backHref: string;
};

export function CatalogFeedback({ notice, failure, backHref }: CatalogFeedbackProps) {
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
      {failure && <Banner tone="negative">{failure}</Banner>}
    </>
  );
}
