import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Demo-Dia-2026";
const PROPERTY_STUDIO = "00000000-0000-4000-8000-000000000107";

test.use({ navigationTimeout: 120_000 });

async function loginManager(page: Page) {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill("gestionnaire@demo-dia.test");
  await page.getByLabel("Mot de passe").fill(PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
  // Le premier rendu du back-office compile en développement : on attend le cookie de session.
  await expect
    .poll(
      async () => (await page.context().cookies()).find((c) => c.name === "dia_demo_role")?.value,
      { timeout: 60_000 },
    )
    .toBe("manager");
  await page.goto("/demo-habitat/biens");
  await page.waitForLoadState("networkidle");
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("B-10 : la liste des biens montre des cartes, sans défilement horizontal", async ({
  page,
}) => {
  await loginManager(page);
  await expect(page.getByRole("heading", { level: 1, name: "Biens" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Nouveau bien" })).toBeVisible();
  const card = page.getByRole("link", { name: /Appartement lumineux à Tokoin/ });
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute("href", /\/biens\/[0-9a-f-]+$/);
  await noHorizontalScroll(page);
});

test("B-10 : le filtre par statut garde le choix dans l'URL", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/biens?statut=draft");
  await expect(page.getByRole("link", { name: /Villa en cours de rédaction/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Appartement lumineux à Tokoin/ })).toHaveCount(0);
});

test("B-11 : la fiche d'un bien montre prix, conditions et actions", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/biens/00000000-0000-4000-8000-000000000102");
  await expect(page.getByRole("heading", { level: 1 }).first()).toContainText(
    "Appartement lumineux",
  );
  await expect(page.getByText(/150\s+000\s+FCFA/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Modifier" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Mettre en avant" })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-12 : l'assistant de création a cinq étapes", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/biens/nouveau");
  await expect(page.getByRole("heading", { level: 1, name: "Créer un bien" })).toBeVisible();
  await expect(page.getByRole("listitem", { name: /Étape 1 sur 5 : Informations/ })).toBeVisible();
  await expect(page.getByRole("listitem", { name: /Étape 5 sur 5 : Localisation/ })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-15 et B-16 : les biens à confirmer mènent au formulaire de confirmation", async ({
  page,
}) => {
  await loginManager(page);
  await page.goto("/demo-habitat/biens/a-confirmer");
  await expect(page.getByRole("heading", { level: 1, name: "Biens à confirmer" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Studio à Kégué/ }).first()).toBeVisible();
  await page.goto(`/demo-habitat/biens/${PROPERTY_STUDIO}/confirmer`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Confirmer la disponibilité" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirmer la disponibilité" })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-14 : mettre en avant jusqu'à une date", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/biens/00000000-0000-4000-8000-000000000102/mettre-en-avant");
  await expect(
    page.getByRole("heading", { level: 1, name: "Mettre en avant un bien" }),
  ).toBeVisible();
  await expect(page.getByLabel("Mettre en avant jusqu'au").first()).toBeVisible();
  await noHorizontalScroll(page);
});
