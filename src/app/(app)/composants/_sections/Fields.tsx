import { Checkbox } from "@/components/dia/Checkbox";
import { CopyField } from "@/components/dia/CopyField";
import { PasswordField } from "@/components/dia/PasswordField";
import { ReasonChooser } from "@/components/dia/ReasonChooser";
import { SearchField } from "@/components/dia/SearchField";
import { Select } from "@/components/dia/Select";
import { Switch } from "@/components/dia/Switch";
import { TextField } from "@/components/dia/TextField";
import { VisitModeChooser } from "@/components/dia/VisitModeChooser";
import { DEMO_PASSWORD_STRONG, DEMO_PASSWORD_WEAK } from "../demo-data";
import { Label, Section, Stack } from "./Section";

export function Fields() {
  return (
    <Section id="champs" title="Champs de formulaire">
      <Stack>
        <Label>Champ de texte : repos, aide, erreur, préfixe et suffixe, multiligne</Label>
        <TextField label="Nom" placeholder="Votre nom" />
        <TextField label="Prix" hint="En FCFA, sans décimales" suffix="FCFA" inputMode="numeric" />
        <TextField label="WhatsApp" prefix="+228" inputMode="tel" defaultValue="90 00 00 00" />
        <TextField
          label="E-mail"
          error="Cette adresse e-mail est incomplète."
          defaultValue="kossi@demo"
        />
        <TextField label="Message" multiline hint="1 000 caractères au plus" />
        <TextField label="Désactivé" disabled defaultValue="Non modifiable" />
        <Label>Liste, cases, interrupteur</Label>
        <Select
          label="Ville"
          options={["Lomé", "Kara", { value: "atakpame", label: "Atakpamé" }]}
          hint="Choisissez une ville"
        />
        <Checkbox label="Garage" />
        <Checkbox label="Jardin" defaultChecked />
        <Switch label="Recevoir les notifications" defaultChecked />
        <Switch label="Désactivé" disabled />
        <Label>Mot de passe : règles affichées d&apos;emblée, faible puis conforme</Label>
        <PasswordField showRules defaultValue={DEMO_PASSWORD_WEAK} />
        <PasswordField showRules defaultValue={DEMO_PASSWORD_STRONG} label="Nouveau mot de passe" />
        <PasswordField error="Le mot de passe est incorrect." label="Avec erreur" />
        <Label>Recherche, copie</Label>
        <SearchField placeholder="Rechercher un contact" />
        <SearchField value="Tokoin" />
        <CopyField label="Lien de votre site" value="https://demo-habitat.example/biens" />
        <Label>Choix unique : motifs et mode de visite</Label>
        <ReasonChooser
          legend="Motif de l'archivage"
          defaultValue="sold"
          options={[
            { value: "sold", label: "Bien vendu", hint: "Le bien disparaît du site." },
            { value: "withdrawn", label: "Retiré par le propriétaire" },
            { value: "other", label: "Autre motif", hint: "Précisez dans le message." },
          ]}
        />
        <VisitModeChooser legend="Que fait le bouton visite ?" value="free" />
      </Stack>
    </Section>
  );
}
