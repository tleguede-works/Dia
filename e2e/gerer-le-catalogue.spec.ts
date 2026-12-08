import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Demo-Dia-2026";

test.use({ navigationTimeout: 120_000 });

async function loginManager(page: Page) {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").first().fill("gestionnaire@demo-dia.test");
  await page.getByLabel("Mot de passe").first().fill(PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).first().click();
  await expect
    .poll(
      async () => (await page.context().cookies()).find((c) => c.name === "dia_demo_role")?.value,
      { timeout: 60_000 },
    )
    .toBe("manager");
  await page.goto("/demo-habitat/catalogue");
  await page.waitForLoadState("networkidle");
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("B-37 : la liste des types de biens et les onglets du catalogue", async ({ page }) => {
  await loginManager(page);
  await expect(page.getByRole("heading", { level: 1, name: "Types de biens" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Villa" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Caractéristiques" })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-38 : créer un type de bien", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/catalogue/types/nouveau");
  await page.getByLabel("Nom").first().fill("Entrepôt Démo");
  await page.getByRole("combobox", { name: "Icône" }).selectOption("building");
  await page.getByRole("button", { name: "Créer le type" }).click();
  await expect(page.getByText("Le type est enregistré.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-38 : refuser un nom de type déjà utilisé", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/catalogue/types/nouveau");
  await page.getByLabel("Nom").first().fill("Villa");
  await page.getByRole("button", { name: "Créer le type" }).click();
  await expect(page.getByText("Un type porte déjà ce nom.")).toBeVisible();
});

test("B-39 et B-40 : lister et créer une caractéristique", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/catalogue/caracteristiques");
  await expect(page.getByRole("heading", { level: 1, name: "Caractéristiques" })).toBeVisible();
  await page.goto("/demo-habitat/catalogue/caracteristiques/nouveau");
  await page.getByLabel("Nom").first().fill("Parking Démo");
  await page.getByRole("button", { name: "Créer la caractéristique" }).click();
  await expect(
    page.getByText("La caractéristique est enregistrée.", { exact: false }),
  ).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-41 : lister les quartiers", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/catalogue/quartiers");
  await expect(page.getByRole("heading", { level: 1, name: "Quartiers" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Adidogomé" }).first()).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-42 : un quartier utilisé ne se supprime pas, il se désactive", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/catalogue/quartiers");
  await page.getByRole("link", { name: "Adidogomé" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Modifier un quartier" })).toBeVisible();
  await page.getByRole("button", { name: "Supprimer le quartier" }).click();
  await page.getByRole("button", { name: "Supprimer le quartier" }).last().click();
  await expect(
    page.getByText("Ce quartier est utilisé par des biens.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Annuler" }).click();
  await page.getByText("Quartier actif").first().click();
  await page.getByRole("button", { name: "Enregistrer le quartier" }).click();
  await expect(page.getByText("Le quartier est enregistré.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-42 : créer un quartier", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/catalogue/quartiers/nouveau");
  await page.getByLabel("Nom").first().fill("Avépozo Démo");
  await page.getByRole("button", { name: "Créer le quartier" }).click();
  await expect(page.getByText("Le quartier est enregistré.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});
