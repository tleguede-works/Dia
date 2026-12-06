import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Demo-Dia-2026";
const ACCOUNTS = {
  manager: "gestionnaire@demo-dia.test",
  secretary: "secretariat@demo-dia.test",
  agent: "agent@demo-dia.test",
};

export async function login(page: Page, role: keyof typeof ACCOUNTS) {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(ACCOUNTS[role]);
  await page.getByLabel("Mot de passe").fill(PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("B-01 : le même message d'échec pour une adresse inconnue et un mauvais mot de passe (ACC-01)", async ({
  page,
}) => {
  for (const email of ["inconnu@demo-dia.test", ACCOUNTS.agent]) {
    await page.goto("/connexion");
    await page.getByLabel("Adresse e-mail").fill(email);
    await page.getByLabel("Mot de passe").fill("Mauvais-1234");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(
      page.getByText("L'adresse e-mail ou le mot de passe est incorrect."),
    ).toBeVisible();
  }
});

test("B-01 : signale une adresse incomplète sous le champ", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill("agent@");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByText("Cette adresse e-mail est incomplète.")).toBeVisible();
});

test("sans session, le back-office renvoie à la connexion", async ({ page }) => {
  await page.goto("/demo-habitat");
  await expect(page).toHaveURL(/\/connexion$/);
});

test("le secrétariat arrive sur Demo Habitat et ne voit pas l'autre agence (E-02)", async ({
  page,
}) => {
  await login(page, "secretary");
  await expect(page).toHaveURL(/\/demo-habitat$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Bonjour");
  await page.goto("/demo-foncier");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/pas accès/);
});

test("B-68 : le gestionnaire de deux agences choisit l'agence (BO-23)", async ({ page }) => {
  await login(page, "manager");
  await expect(page).toHaveURL(/\/choisir-agence$/);
  await page.getByRole("link", { name: /Demo Foncier/ }).click();
  await expect(page).toHaveURL(/\/demo-foncier$/);
});

test("G.2 : l'agent n'a ni catalogue, ni équipe, ni création de bien", async ({ page }) => {
  await login(page, "agent");
  await expect(page).toHaveURL(/\/demo-habitat$/);
  await expect(page.getByRole("link", { name: "Catalogue" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Équipe" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Nouveau bien" })).toHaveCount(0);
});

test("B-02 : la même réponse que l'adresse existe ou non (ACC-02)", async ({ page }) => {
  for (const email of ["inconnu@demo-dia.test", ACCOUNTS.manager]) {
    await page.goto("/connexion/mot-de-passe-oublie");
    await page.getByLabel("Adresse e-mail").fill(email);
    await page.getByRole("button", { name: "Envoyer le lien" }).click();
    await expect(
      page.getByText("Si cette adresse correspond à un compte, un lien vient d'y être envoyé."),
    ).toBeVisible();
  }
});

test("B-03 et B-04 : un lien expiré mène à E-05", async ({ page }) => {
  await page.goto("/connexion/nouveau-mot-de-passe/expire");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/lien n'est plus valide/);
  await page.goto("/invitation/expire");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/lien n'est plus valide/);
});

test("B-03 : refuse un mot de passe faible et deux saisies différentes", async ({ page }) => {
  await page.goto("/connexion/nouveau-mot-de-passe/valide");
  await page.locator("input[autocomplete='new-password']").first().fill("faible");
  await page.locator("input[autocomplete='new-password']").nth(1).fill("autre");
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(
    page.getByText("Ce mot de passe ne respecte pas les règles ci-dessous."),
  ).toBeVisible();
});

test("B-03 : un nouveau mot de passe valide ramène à la connexion", async ({ page }) => {
  await page.goto("/connexion/nouveau-mot-de-passe/valide");
  await page.locator("input[autocomplete='new-password']").first().fill("Nouveau2026");
  await page.locator("input[autocomplete='new-password']").nth(1).fill("Nouveau2026");
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(page).toHaveURL(/\/connexion\?reinitialise=1$/);
  await expect(page.getByText("Votre mot de passe est enregistré. Connectez-vous.")).toBeVisible();
});

test("le cadre : barre latérale sur ordinateur, barre basse sur téléphone, sans défilement horizontal", async ({
  page,
}, info) => {
  await login(page, "secretary");
  await expect(page).toHaveURL(/\/demo-habitat$/);
  await noHorizontalScroll(page);
  const nav = page.getByRole("navigation", { name: /Navigation|Menu/ });
  if (info.project.name === "mobile-360") await expect(page.locator("nav").last()).toBeVisible();
  else await expect(page.getByRole("complementary").first()).toBeVisible();
  await expect(nav.first()).toBeVisible();
});

test("le sélecteur de rôle de démonstration change les droits (T-47)", async ({ page }) => {
  await login(page, "secretary");
  await page.getByRole("button", { name: "Menu utilisateur" }).click();
  await page.getByRole("menuitem", { name: /Rôle de démonstration : Gestionnaire/ }).click();
  await expect(page.getByRole("banner").getByText("Gestionnaire")).toBeVisible();
});

test("se déconnecter ramène à la connexion", async ({ page }) => {
  await login(page, "secretary");
  await page.getByRole("button", { name: "Menu utilisateur" }).click();
  await page.getByRole("menuitem", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL(/\/connexion$/);
  await page.goto("/demo-habitat");
  await expect(page).toHaveURL(/\/connexion$/);
});
