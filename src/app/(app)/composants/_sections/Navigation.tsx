"use client";

import { useState } from "react";
import { BottomBar } from "@/components/dia/BottomBar";
import { Button } from "@/components/dia/Button";
import { FiltersDrawer } from "@/components/dia/FiltersDrawer";
import { Menu } from "@/components/dia/Menu";
import { Pagination } from "@/components/dia/Pagination";
import { SegmentedControl } from "@/components/dia/SegmentedControl";
import { SettingsNav } from "@/components/dia/SettingsNav";
import { Sheet } from "@/components/dia/Sheet";
import { Sidebar } from "@/components/dia/Sidebar";
import { SiteHeader } from "@/components/dia/SiteHeader";
import { Stepper } from "@/components/dia/Stepper";
import { Tabs } from "@/components/dia/Tabs";
import { TopBar } from "@/components/dia/TopBar";
import { IconButton } from "@/components/dia/IconButton";
import { DEMO_NAV } from "../demo-data";
import { Label, Row, Section, Stack } from "./Section";

type Surface = "sheet" | "drawer" | "modal" | "filters" | null;

// La barre basse est fixe : ce cadre en fait sa référence de position pour la page de test.
const FRAME = {
  position: "relative",
  transform: "translateZ(0)",
  minHeight: 96,
  overflow: "hidden",
} as const;

export function Navigation() {
  const [surface, setSurface] = useState<Surface>(null);
  const close = () => setSurface(null);
  return (
    <Section id="navigation" title="Navigation et surfaces">
      <Stack>
        <Label>Onglets, bascule, pagination, étapes</Label>
        <Tabs
          label="Demandes"
          items={[
            { id: "new", label: "Nouvelles", count: 4 },
            { id: "done", label: "Traitées" },
            { id: "lost", label: "Perdues", count: 1 },
          ]}
        />
        <SegmentedControl
          label="Affichage"
          items={[
            { id: "grid", label: "Grille", icon: "grid" },
            { id: "list", label: "Liste", icon: "list" },
          ]}
        />
        <Pagination page={2} total={187} pageSize={20} />
        <Stepper steps={["Bien", "Vos informations", "Envoi"]} current={1} />
        <Label>Menu d&apos;actions, feuille, tiroir, modale, filtres</Label>
        <Row>
          <Menu
            label="Actions du bien"
            items={[
              { label: "Modifier", icon: "edit", onSelect: () => undefined },
              {
                label: "Archiver",
                icon: "trash",
                danger: true,
                divider: true,
                onSelect: () => undefined,
              },
            ]}
          />
          <Button variant="secondary" onClick={() => setSurface("sheet")}>
            Ouvrir la feuille
          </Button>
          <Button variant="secondary" onClick={() => setSurface("drawer")}>
            Ouvrir le tiroir
          </Button>
          <Button variant="secondary" onClick={() => setSurface("modal")}>
            Ouvrir la modale
          </Button>
          <Button variant="secondary" onClick={() => setSurface("filters")}>
            Ouvrir les filtres
          </Button>
        </Row>
        {(["sheet", "drawer", "modal"] as const).map((variant) => (
          <Sheet
            key={variant}
            open={surface === variant}
            variant={variant}
            title={`Surface ${variant}`}
            onClose={close}
            footer={
              <>
                <Button variant="ghost" onClick={close}>
                  Annuler
                </Button>
                <Button onClick={close}>Confirmer</Button>
              </>
            }
          >
            Contenu de démonstration de la surface.
          </Sheet>
        ))}
        <FiltersDrawer
          open={surface === "filters"}
          count={128}
          onApply={close}
          onClear={close}
          onClose={close}
        >
          Champs de filtre de démonstration.
        </FiltersDrawer>
        <Label>Barre de titre, barre latérale, réglages, en-tête de site, barre basse</Label>
        <TopBar
          title="Biens"
          subtitle="Demo Habitat"
          trailing={<IconButton icon="bell" label="Notifications" />}
        />
        <div style={{ width: 280 }}>
          <Sidebar items={DEMO_NAV} active="requests" />
        </div>
        <div style={{ width: 280 }}>
          <SettingsNav items={DEMO_NAV.slice(0, 3)} active="home" />
        </div>
        <SiteHeader
          brand="Demo Habitat"
          items={DEMO_NAV.slice(0, 3)}
          active="home"
          action={<Button size="sm">Contacter</Button>}
        />
        <div style={FRAME}>
          <BottomBar items={DEMO_NAV.slice(0, 4)} active="home" />
        </div>
      </Stack>
    </Section>
  );
}
