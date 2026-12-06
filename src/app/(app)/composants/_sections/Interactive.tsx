"use client";

import { Banner } from "@/components/dia/Banner";
import { PhotoUploader } from "@/components/dia/PhotoUploader";
import { ReorderList } from "@/components/dia/ReorderList";
import { Label, Section, Stack } from "./Section";

/** Composants dont les gestionnaires s'écrivent côté navigateur : fermeture, envoi de photos, ordre. */
export function Interactive() {
  return (
    <Section id="interactions" title="Interactions">
      <Stack>
        <Label>Bannière avec fermeture</Label>
        <Banner tone="info" onClose={() => undefined} title="Avec fermeture">
          Le bouton de fermeture est nommé.
        </Banner>
        <Label>Envoi de photos : normal, en cours, en échec</Label>
        <PhotoUploader
          items={[
            { id: 1, alt: "Photo 1" },
            { id: 2, alt: "Photo 2", state: "uploading", progress: 60 },
            { id: 3, alt: "Photo 3", state: "error" },
          ]}
          onAdd={() => undefined}
          onRemove={() => undefined}
        />
        <Label>Ordre des photos aux boutons</Label>
        <ReorderList
          items={[
            { id: "1", label: "Salon" },
            { id: "2", label: "Cuisine", hint: "Photo principale" },
            { id: "3", label: "Chambre" },
          ]}
        />
      </Stack>
    </Section>
  );
}
