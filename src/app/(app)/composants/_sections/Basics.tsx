import { Avatar } from "@/components/dia/Avatar";
import { Banner } from "@/components/dia/Banner";
import { Button } from "@/components/dia/Button";
import { Chip } from "@/components/dia/Chip";
import { EmptyState } from "@/components/dia/EmptyState";
import { IconButton } from "@/components/dia/IconButton";
import { Motif } from "@/components/dia/Motif";
import { Skeleton } from "@/components/dia/Skeleton";
import { StatusPill } from "@/components/dia/StatusPill";
import { Toast } from "@/components/dia/Toast";
import { Label, Row, Section, Stack } from "./Section";

const VARIANTS = ["primary", "accent", "secondary", "ghost", "danger"] as const;
const TONES = ["neutral", "info", "positive", "attention", "negative"] as const;

export function Basics() {
  return (
    <>
      <Section id="boutons" title="Boutons, icônes, pastilles">
        <Stack>
          <Label>Variantes (md)</Label>
          <Row>
            {VARIANTS.map((variant) => (
              <Button key={variant} variant={variant} icon="plus">
                {`Bouton ${variant}`}
              </Button>
            ))}
          </Row>
          <Label>Tailles, chargement, désactivé, pleine largeur</Label>
          <Row>
            <Button size="sm">Petit</Button>
            <Button size="lg">Grand</Button>
            <Button loading>Envoi</Button>
            <Button disabled>Désactivé</Button>
            <Button iconRight="arrow-right">Suivant</Button>
          </Row>
          <Button full variant="secondary">
            Pleine largeur
          </Button>
          <Label>Bouton icône (zone tactile de 44 px)</Label>
          <Row>
            <IconButton icon="x" label="Fermer" />
            <IconButton icon="sliders" label="Filtres" raised />
            <IconButton icon="heart" label="Désactivé" disabled />
          </Row>
          <Label>Pastilles de statut : un mot et une icône par ton</Label>
          <Row>
            {TONES.map((tone) => (
              <StatusPill key={tone} tone={tone}>
                {`Ton ${tone}`}
              </StatusPill>
            ))}
          </Row>
          <Label>Chips : repos, choisi, avec compteur</Label>
          <Row>
            <Chip>Appartement</Chip>
            <Chip selected>Maison</Chip>
            <Chip count={12}>Terrain</Chip>
          </Row>
          <Label>Avatars</Label>
          <Row>
            <Avatar name="Kossi Amegah" />
            <Avatar name="Ama" size={32} />
            <Avatar name="Yawa Mensah" status="online" size={56} />
          </Row>
        </Stack>
      </Section>
      <Section id="etats" title="Chargement, vide, messages">
        <Stack>
          <Label>Squelettes à la forme du contenu</Label>
          <Skeleton h={120} />
          <Row>
            <Skeleton w={160} h={20} />
            <Skeleton w={96} h={20} />
          </Row>
          <Label>Bannières : chaque ton a une icône</Label>
          {TONES.map((tone) => (
            <Banner key={tone} tone={tone} title={`Bannière ${tone}`}>
              Texte d&apos;explication de la bannière.
            </Banner>
          ))}
          <Label>Toast (positif, négatif, neutre)</Label>
          <Row>
            <Toast tone="positive">Bien publié</Toast>
            <Toast tone="negative">Échec de l&apos;enregistrement</Toast>
            <Toast>Brouillon enregistré</Toast>
          </Row>
          <Label>État vide</Label>
          <EmptyState
            title="Aucune demande pour l'instant"
            text="Partagez le lien de vos biens pour recevoir vos premières demandes."
            action={<Button>Copier le lien</Button>}
          />
          <Label>Motif : disques et quarts de cercle</Label>
          <Row>
            <div style={{ width: 160, height: 120 }}>
              <Motif variant="discs" />
            </div>
            <div style={{ width: 160, height: 120 }}>
              <Motif variant="quarters" />
            </div>
          </Row>
        </Stack>
      </Section>
    </>
  );
}
