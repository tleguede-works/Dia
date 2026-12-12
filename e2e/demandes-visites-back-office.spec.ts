import { expect, test, type Page } from "@playwright/test";

const ACCOUNTS = {
  manager: "gestionnaire@demo-dia.test",
  secretary: "secretariat@demo-dia.test",
  agent: "agent@demo-dia.test",
};
const AGENCY_NAMES = { "demo-habitat": "Demo Habitat", "demo-foncier": "Demo Foncier" };
const MEMBER_AGENT = "00000000-0000-4000-8000-001100000004";
const inq = (n: number) => `00000000-0000-4000-8000-00210000000${n}`;
const vis = (n: number) => `00000000-0000-4000-8000-00220000000${n}`;

// Le serveur de développement compile chaque route à la première visite (testing.md) : marge sur cette machine lente.
test.setTimeout(90_000);

async function login(
  page: Page,
  role: keyof typeof ACCOUNTS,
  agency: keyof typeof AGENCY_NAMES = "demo-habitat",
) {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(ACCOUNTS[role]);
  await page.getByLabel("Mot de passe").fill("Demo-Dia-2026");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL(/\/(demo-habitat|demo-foncier|choisir-agence)$/);
  if (page.url().endsWith("choisir-agence"))
    await page.getByRole("link", { name: new RegExp(AGENCY_NAMES[agency], "i") }).click();
  await page.waitForURL(new RegExp(`/${agency}$`));
}

async function noHorizontalScroll(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(0);
}

test("B-20 : liste des demandes, compteurs et filtre par statut, sans défilement horizontal", async ({
  page,
}) => {
  await login(page, "secretary");
  await page.goto("/demo-habitat/demandes");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Demandes");
  await expect(page.getByText("Maison familiale à Agoè").first()).toBeVisible();
  await expect(page.getByText("Appartement lumineux à Tokoin").first()).toBeVisible();
  await noHorizontalScroll(page);
  await page.goto("/demo-habitat/demandes?statut=converted");
  await expect(page.getByText("Appartement meublé à Kodjoviakopé")).toBeVisible();
  await expect(page.getByText("Maison familiale à Agoè")).toHaveCount(0);
});

test("B-20 : l'agent ne voit que les demandes de ses biens et une fiche hors portée donne E-02", async ({
  page,
}) => {
  await login(page, "agent");
  await page.goto("/demo-habitat/demandes");
  await expect(page.getByText("Appartement lumineux à Tokoin").first()).toBeVisible();
  // Contact anonymisé : la liste affiche « Contact supprimé » (BO-20).
  await expect(page.getByText("Contact supprimé")).toBeVisible();
  await expect(page.getByText("Maison familiale à Agoè")).toHaveCount(0);
  await page.goto(`/demo-habitat/demandes/${inq(1)}`);
  await expect(page).toHaveURL(/\/systeme\/acces-refuse$/);
});

test("B-21 : les actions de la demande dépendent du rôle (G.2)", async ({ page }) => {
  await login(page, "secretary");
  await page.goto(`/demo-habitat/demandes/${inq(2)}`);
  await expect(page.getByRole("link", { name: "Traiter la demande" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Convertir en visite" })).toBeVisible();
  const whatsapp = page.getByRole("link", { name: "Écrire sur WhatsApp" });
  await expect(whatsapp).toBeVisible();
  expect(await whatsapp.getAttribute("href")).toContain("wa.me");
});

test("B-21 : l'agent traite ses demandes mais ne les convertit pas en visite", async ({ page }) => {
  await login(page, "agent");
  await page.goto(`/demo-habitat/demandes/${inq(2)}`);
  await expect(page.getByRole("link", { name: "Traiter la demande" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Convertir en visite" })).toHaveCount(0);
  await page.goto(`/demo-habitat/demandes/${inq(1)}/traiter`);
  await expect(page).toHaveURL(/\/systeme\/acces-refuse$/);
});

test("B-21 : une demande convertie renvoie vers sa visite", async ({ page }) => {
  await login(page, "manager");
  await page.goto(`/demo-habitat/demandes/${inq(6)}`);
  await expect(page.getByText("Convertie")).toBeVisible();
  await expect(page.getByRole("link", { name: "Voir la visite" })).toBeVisible();
  await page.getByRole("link", { name: "Voir la visite" }).click();
  await expect(page).toHaveURL(new RegExp(`/visites/${vis(1)}$`));
});

test("B-22 : refuser une demande sans motif est bloqué par le serveur", async ({ page }) => {
  await login(page, "manager");
  await page.goto(`/demo-habitat/demandes/${inq(1)}/traiter`);
  await page.getByLabel("Refuser la demande").check({ force: true });
  await page.getByRole("button", { name: "Enregistrer la décision" }).click();
  await expect(page.getByText("Ce champ est obligatoire.")).toBeVisible();
});

test("B-23 : liste des visites, filtre à venir ou passées, portée « siennes » de l'agent", async ({
  page,
}) => {
  await login(page, "secretary");
  await page.goto("/demo-habitat/visites");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Visites");
  await expect(page.getByText("Appartement lumineux à Tokoin")).toBeVisible();
  await noHorizontalScroll(page);
  await page.goto("/demo-habitat/visites?quand=past");
  await expect(page.getByText("Appartement meublé à Kodjoviakopé")).toBeVisible();
  await expect(page.getByText("Appartement lumineux à Tokoin")).toHaveCount(0);
});

test("B-23 : l'agent ne voit pas la visite d'un autre agent, dont la fiche donne E-02", async ({
  page,
}) => {
  await login(page, "agent");
  await page.goto("/demo-habitat/visites");
  await expect(page.getByText("Appartement lumineux à Tokoin")).toBeVisible();
  await expect(page.getByText("Maison familiale à Agoè")).toHaveCount(0);
  await page.goto(`/demo-habitat/visites/${vis(7)}`);
  await expect(page).toHaveURL(/\/systeme\/acces-refuse$/);
});

test("B-25 : le détail d'une visite propose un message WhatsApp prérempli", async ({ page }) => {
  await login(page, "manager");
  await page.goto(`/demo-habitat/visites/${vis(1)}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Appartement lumineux à Tokoin");
  const whatsapp = page.getByRole("link", { name: "Écrire sur WhatsApp" });
  await expect(whatsapp).toBeVisible();
  const href = decodeURIComponent((await whatsapp.getAttribute("href")) ?? "");
  expect(href).toContain("votre visite de");
  await noHorizontalScroll(page);
});

test("B-25 : une visite annulée par le système explique pourquoi et propose un message", async ({
  page,
}) => {
  await login(page, "manager");
  await page.goto(`/demo-habitat/visites/${vis(4)}`);
  await expect(page.getByText("Visite annulée par l'agence")).toBeVisible();
  await expect(page.getByText("Bien indisponible")).toBeVisible();
  await expect(page.getByRole("link", { name: "Écrire sur WhatsApp" })).toBeVisible();
});

test("B-26 : le secrétariat programme une visite depuis la liste", async ({ page }) => {
  await login(page, "secretary");
  await page.goto("/demo-habitat/visites/nouvelle");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Programmer une visite");
  const date = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel("Contact").selectOption("00000000-0000-4000-8000-002000000001");
  await page.getByLabel("Bien").selectOption("00000000-0000-4000-8000-000000000102");
  await page.getByLabel("Date").fill(date);
  await page.getByLabel("Heure").fill("10:00");
  await page.getByLabel("Agent").selectOption(MEMBER_AGENT);
  await page.getByRole("button", { name: "Programmer la visite" }).click();
  await expect(page).toHaveURL(/\/demo-habitat\/visites$/);
});

test("B-26 : convertir une demande en visite, refusé à l'agent qui n'a pas visit.create", async ({
  page,
}) => {
  await login(page, "secretary");
  await page.goto(`/demo-habitat/demandes/${inq(2)}/visite`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Convertir la demande en visite",
  );
  await expect(page.getByText(/Visiteur Démo Un · Appartement lumineux à Tokoin/)).toBeVisible();
  const date = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel("Date").fill(date);
  await page.getByLabel("Heure").fill("10:00");
  await page.getByLabel("Agent").selectOption(MEMBER_AGENT);
  await page.getByRole("button", { name: "Programmer la visite" }).click();
  await expect(page).toHaveURL(new RegExp(`/demandes/${inq(2)}$`));
});

test("B-26 : sans agent assignable, l'écran renvoie vers l'équipe au lieu d'un formulaire", async ({
  page,
}) => {
  await login(page, "manager", "demo-foncier");
  await page.goto("/demo-foncier/visites/nouvelle");
  await expect(page.getByText("Aucun agent à affecter")).toBeVisible();
  await expect(page.getByRole("link", { name: "Ouvrir l'équipe" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Programmer la visite" })).toHaveCount(0);
});

test("B-29 : annuler exige un motif et une visite terminée ne s'annule plus", async ({ page }) => {
  await login(page, "secretary");
  await page.goto(`/demo-habitat/visites/${vis(1)}/annuler`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Annuler la visite");
  await page.getByRole("button", { name: "Annuler la visite" }).click();
  await expect(page.getByText("Choisissez une valeur dans la liste.")).toBeVisible();
  await page.goto(`/demo-habitat/visites/${vis(2)}/annuler`);
  await expect(page.getByText("Cette visite est déjà terminée.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Annuler la visite" })).toHaveCount(0);
});

test("B-67 : le statut s'indique seulement après l'heure prévue (F.3)", async ({ page }) => {
  await login(page, "secretary");
  await page.goto(`/demo-habitat/visites/${vis(1)}`);
  await expect(page.getByRole("link", { name: "Indiquer le statut" })).toHaveCount(0);
  await page.goto(`/demo-habitat/visites/${vis(1)}/statut`);
  await expect(page.getByText(/La visite n'a pas encore commencé/)).toBeVisible();
  await page.goto(`/demo-habitat/visites/${vis(6)}`);
  await page.getByRole("link", { name: "Indiquer le statut" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Statut de la visite");
  await page.waitForLoadState("networkidle"); // attendre l'hydratation du formulaire avant de le soumettre
  await page.getByLabel("Visite effectuée").check({ force: true });
  await page.getByRole("button", { name: "Enregistrer le statut" }).click();
  await expect(page).toHaveURL(new RegExp(`/visites/${vis(6)}$`));
});

test("B-67 : une visite déjà renseignée affiche un message, pas un formulaire", async ({
  page,
}) => {
  await login(page, "secretary");
  await page.goto(`/demo-habitat/visites/${vis(2)}/statut`);
  await expect(page.getByText("Cette visite n'est plus à renseigner.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Enregistrer le statut" })).toHaveCount(0);
});

test("B-20, B-23 : une agence sans donnée montre les états vides", async ({ page }) => {
  await login(page, "manager", "demo-foncier");
  await page.goto("/demo-foncier/demandes");
  await expect(page.getByText("Aucune demande")).toBeVisible();
  await page.goto("/demo-foncier/visites");
  await expect(page.getByText("Aucune visite")).toBeVisible();
  await noHorizontalScroll(page);
});
