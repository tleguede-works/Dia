import { AuthCard } from "@/components/dia/AuthCard";
import { Button, ButtonLink } from "@/components/dia/Button";
import { DetailHeader } from "@/components/dia/DetailHeader";
import { FormActions } from "@/components/dia/FormActions";
import { FormSection } from "@/components/dia/FormSection";
import { Hero } from "@/components/dia/Hero";
import { LegalPage } from "@/components/dia/LegalPage";
import { PageHeader } from "@/components/dia/PageHeader";
import { SiteFooter } from "@/components/dia/SiteFooter";
import { SystemPage } from "@/components/dia/SystemPage";
import { TextField } from "@/components/dia/TextField";
import { DEMO_LEGAL } from "../demo-data";
import { Label, Section, Stack } from "./Section";

const BOX = {
  height: 520,
  overflow: "auto",
  border: "1px solid var(--line)",
  borderRadius: "var(--radius-lg)",
} as const;

export function Pages() {
  return (
    <Section id="pages" title="En-têtes, formulaires, pages">
      <Stack>
        <PageHeader
          title="Biens"
          description="Tous les biens de l'agence."
          breadcrumb={[{ label: "Accueil", href: "#home" }, { label: "Biens" }]}
          actions={<Button icon="plus">Ajouter un bien</Button>}
        />
        <DetailHeader
          title="Demande de visite"
          subtitle="Villa de 4 chambres, Adidogomé"
          status={{ tone: "attention", label: "À traiter" }}
          meta={[
            { label: "Reçue le", value: "05/12/2026" },
            { label: "Agent", value: "Kossi Amegah (démo)" },
          ]}
          backHref="#demandes"
          actions={
            <ButtonLink href="#visite" variant="secondary">
              Créer la visite
            </ButtonLink>
          }
        />
        <FormSection
          title="Prix et conditions"
          description="Les conditions d'entrée sont visibles sur la fiche."
        >
          <TextField label="Prix" suffix="FCFA" inputMode="numeric" />
          <TextField label="Avance" suffix="mois" inputMode="numeric" />
        </FormSection>
        <FormActions
          primaryLabel="Publier"
          secondaryLabel="Enregistrer le brouillon"
          destructiveLabel="Supprimer"
          dirty
          sticky={false}
        />
        <Label>Accueil, pied de site</Label>
        <Hero
          eyebrow="Lomé"
          title="Trouvez votre logement"
          text="Des biens vérifiés par des agences de confiance."
        >
          <Button variant="accent" icon="search">
            Rechercher
          </Button>
        </Hero>
        <SiteFooter
          brand="Demo Habitat"
          about="Agence de démonstration."
          links={[
            { label: "Mentions légales", href: "#mentions" },
            { label: "Confidentialité", href: "#confidentialite" },
          ]}
        />
        <Label>Pages système, légale, connexion</Label>
        <SystemPage
          kind="notfound"
          code="404"
          inline
          actions={<ButtonLink href="#home">Retour à l&apos;accueil</ButtonLink>}
        />
        <SystemPage
          kind="maintenance"
          inline
          detail="Retour prévu à 14 h 30"
          actions={
            <ButtonLink href="#home" variant="secondary">
              Réessayer
            </ButtonLink>
          }
        />
        <div style={BOX}>
          <LegalPage title="Mentions légales" updated="05/12/2026" sections={DEMO_LEGAL} />
        </div>
        <div style={BOX}>
          <AuthCard
            title="Connexion"
            subtitle="Accédez à votre agence."
            footer={<a href="#oubli">Mot de passe oublié</a>}
          >
            <TextField label="E-mail" type="email" autoComplete="email" />
            <Button full>Se connecter</Button>
          </AuthCard>
        </div>
      </Stack>
    </Section>
  );
}
