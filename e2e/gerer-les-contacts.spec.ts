import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Demo-Dia-2026";
const CONTACT_ONE = "00000000-0000-4000-8000-002000000001";
const CONTACT_ANONYMIZED = "00000000-0000-4000-8000-002000000005";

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
  await page.goto("/demo-habitat/contacts");
  await page.waitForLoadState("networkidle");
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("B-30 : la liste des contacts se filtre par étape", async ({ page }) => {
  await loginManager(page);
  await expect(page.getByRole("heading", { level: 1, name: "Contacts" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Visiteur Démo Un/ }).first()).toBeVisible();
  await page.goto("/demo-habitat/contacts?etape=won");
  await expect(page.getByRole("heading", { name: "Aucun contact avec ce filtre." })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-31 : la fiche contact montre l'historique et les actions", async ({ page }) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/contacts/${CONTACT_ONE}`);
  await expect(page.getByRole("heading", { level: 1, name: "Visiteur Démo Un" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Demandes" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Modifier le contact" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Anonymiser le contact" })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-31 : un contact anonymisé n'a plus de coordonnées ni d'actions", async ({ page }) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/contacts/${CONTACT_ANONYMIZED}`);
  await expect(page.getByRole("heading", { level: 1, name: "Contact supprimé" })).toBeVisible();
  await expect(
    page.getByRole("status").getByText("Le nom, le numéro et l'e-mail ont été effacés."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Modifier le contact" })).toHaveCount(0);
  await noHorizontalScroll(page);
});

test("B-32 : un numéro déjà connu renvoie vers la fiche existante", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/contacts/nouveau");
  await page.getByLabel("Nom").first().fill("Doublon Démo");
  await page.getByLabel("Téléphone").first().fill("90 00 01 01");
  await page.getByRole("button", { name: "Ajouter le contact" }).click();
  await expect(page.getByText("Ce numéro est déjà connu dans l'agence.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Ouvrir la fiche existante" })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-32 : ajouter un contact valide", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/contacts/nouveau");
  await page.getByLabel("Nom").first().fill("Nouveau Contact Démo");
  await page.getByLabel("Téléphone").first().fill("91 23 45 67");
  await page.getByRole("button", { name: "Ajouter le contact" }).click();
  await expect(page.getByText("Le contact est enregistré.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-33 : changer l'étape d'un contact", async ({ page }) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/contacts/${CONTACT_ONE}/etape`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Changer l'étape ou ajouter une note" }),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Étape" }).selectOption("won");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("La fiche est mise à jour.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-66 : anonymiser un contact demande une confirmation", async ({ page }) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/contacts/${CONTACT_ONE}/anonymiser`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Anonymiser le contact" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Anonymiser le contact" }).click();
  await expect(page.getByRole("alert").getByText("Cochez la case pour confirmer.")).toBeVisible();
  await page.getByText("Je confirme vouloir anonymiser ce contact.").first().click();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await page.getByRole("button", { name: "Anonymiser le contact" }).click();
  await expect(page.getByText("Le contact est anonymisé.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});
