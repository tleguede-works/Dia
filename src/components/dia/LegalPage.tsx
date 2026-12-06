"use client";

import { styled } from "@mui/material/styles";
import { fr } from "@/i18n/fr";
import { v } from "@/theme/vars";

export type LegalSection = { id: string; title: string; body: string | readonly string[] };

export type LegalPageProps = {
  title: string;
  /** Date de mise à jour, déjà formatée (« 05/12/2026 ») : toujours indiquée. */
  updated: string;
  sections: readonly LegalSection[];
};

// Largeur de lecture de 68 caractères : ne pas l'élargir (design/components/LegalPage).
const READING_WIDTH = "68ch";

const Root = styled("div")(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(8),
  padding: `${theme.spacing(8)} ${theme.spacing(5)}`,
  maxWidth: 1200,
  margin: "0 auto",
  // Le sommaire passe au-dessus du texte sous 720 px.
  "@media (min-width: 720px)": { gridTemplateColumns: "240px 1fr" },
  "& nav": {
    ...theme.typography.bodySm,
    "@media (min-width: 720px)": { position: "sticky", top: theme.spacing(20), alignSelf: "start" },
  },
  "& nav ol": { display: "grid", gap: theme.spacing(1), margin: 0, paddingLeft: theme.spacing(5) },
  "& nav a": { display: "inline-flex", alignItems: "center", minHeight: 44, color: v("brand") },
  "& article": { maxWidth: READING_WIDTH },
  "& h1": { ...theme.typography.displayLg, margin: 0 },
  "& .updated": { ...theme.typography.bodySm, color: v("ink-muted") },
  "& h2": {
    ...theme.typography.titleMd,
    margin: `${theme.spacing(8)} 0 ${theme.spacing(3)}`,
    scrollMarginTop: theme.spacing(20),
  },
  "& p": { ...theme.typography.body, margin: `0 0 ${theme.spacing(3)}` },
}));

export function LegalPage({ title, updated, sections }: LegalPageProps) {
  return (
    <Root>
      <nav aria-label={fr.legal.toc}>
        <ol>
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.title}</a>
            </li>
          ))}
        </ol>
      </nav>
      <article>
        <h1>{title}</h1>
        <p className="updated">{fr.legal.updated(updated)}</p>
        {sections.map((section) => (
          <section key={section.id}>
            <h2 id={section.id}>{section.title}</h2>
            {(typeof section.body === "string" ? [section.body] : section.body).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </article>
    </Root>
  );
}
