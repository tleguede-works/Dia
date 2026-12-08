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
  await page.goto("/demo-habitat/reglages");
  await page.waitForLoadState("networkidle");
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("B-53 : identité et marque, couleur refusée sous 4,5:1", async ({ page }) => {
  await loginManager(page);
  await expect(page.getByRole("heading", { level: 1, name: "Identité et marque" })).toBeVisible();
  await page.getByLabel("Couleur principale").first().fill("#FFFFFF");
  await page.getByRole("button", { name: "Enregistrer l'identité" }).click();
  await expect(
    page.getByText("Cette couleur n'atteint pas un contraste de 4,5:1 sur le fond clair."),
  ).toBeVisible();
  await page.getByLabel("Couleur principale").first().fill("#1F5C4D");
  await page.getByRole("button", { name: "Enregistrer l'identité" }).click();
  await expect(page.getByText("L'identité est enregistrée.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-54 : le domaine du site est en lecture seule", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/reglages/domaine");
  await expect(page.getByRole("heading", { level: 1, name: "Domaine du site" })).toBeVisible();
  await expect(page.getByText("demo-habitat.localhost").first()).toBeVisible();
  await expect(page.getByText("Le domaine se change sur demande auprès de DIA")).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-55 : changer le mode de visite demande une confirmation", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/reglages/visites");
  await expect(
    page.getByRole("heading", { level: 1, name: "Mode de visite et frais" }),
  ).toBeVisible();
  await page.getByText("Contact seul", { exact: true }).first().click();
  await page.getByRole("button", { name: "Enregistrer les réglages" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Changer le mode de visite ?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Confirmer le changement" }).click();
  await expect(page.getByText("Les réglages sont enregistrés.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-56 : enregistrer les textes légaux", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/reglages/textes-legaux");
  await expect(page.getByRole("heading", { level: 1, name: "Textes légaux" })).toBeVisible();
  await page
    .getByLabel("Politique de confidentialité")
    .first()
    .fill("Texte de démonstration pour la politique de confidentialité.");
  await page.getByRole("button", { name: "Enregistrer les textes" }).click();
  await expect(
    page.getByText("Les textes légaux sont enregistrés.", { exact: false }),
  ).toBeVisible();
  await noHorizontalScroll(page);
});
