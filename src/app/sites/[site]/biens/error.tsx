"use client";

import { Button } from "@/components/dia/Button";
import { EmptyState } from "@/components/dia/EmptyState";
import { fr } from "@/i18n/fr";
import { Page } from "../_components/layout";

type SearchErrorProps = { reset: () => void };

// Un échec de lecture sur P-02 : message propre à cet écran et reprise par rechargement réel.
export default function SearchError({ reset }: SearchErrorProps) {
  return (
    <Page>
      <EmptyState
        title={fr.site.search.error.title}
        text={fr.site.search.error.text}
        action={<Button onClick={reset}>{fr.system.actions.retry}</Button>}
      />
    </Page>
  );
}
