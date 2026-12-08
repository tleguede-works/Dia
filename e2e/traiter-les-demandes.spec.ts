import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Demo-Dia-2026";
const INQUIRY_ONE = "00000000-0000-4000-8000-002100000001";
const INQUIRY_TWO = "00000000-0000-4000-8000-002100000002";
const VISIT_ONE = "00000000-0000-4000-8000-002200000001";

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
  await page.goto("/demo-habitat/demandes");
  await page.waitForLoadState("networkidle");
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("B-20 : la liste des demandes se filtre par statut", async ({ page }) => {
  await loginManager(page);
  await expect(page.getByRole("heading", { level: 1, name: "Demandes" })).toBeVisible();
  await expect(page.locator(`a[href$="/demandes/${INQUIRY_ONE}"]`).first()).toBeVisible();
  await page.getByRole("link", { name: /^Qualifiée/ }).click();
  await expect(page).toHaveURL(/statut=qualified/);
  await expect(page.locator(`a[href$="/demandes/${INQUIRY_ONE}"]`).first()).toHaveCount(0);
  await noHorizontalScroll(page);
});

test("B-21 : le détail d'une demande montre contact, bien et actions", async ({ page }) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/demandes/${INQUIRY_TWO}`);
  await expect(page.getByRole("heading", { level: 1, name: "Visiteur Démo Un" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Convertir en visite" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Traiter la demande" })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-22 : traiter une demande et annoncer l'enregistrement de démonstration", async ({
  page,
}) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/demandes/${INQUIRY_ONE}/traiter`);
  await expect(page.getByRole("heading", { level: 1, name: "Traiter la demande" })).toBeVisible();
  await page.getByRole("button", { name: "Enregistrer la décision" }).click();
  await expect(page.getByText("La demande est traitée.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-23 : les visites à venir et passées sont séparées", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/visites");
  await expect(page.getByRole("heading", { level: 1, name: "Visites" })).toBeVisible();
  await expect(page.locator(`a[href$="/visites/${VISIT_ONE}"]`).first()).toBeVisible();
  await page.getByRole("link", { name: "Passées" }).click();
  await expect(page).toHaveURL(/quand=passe/);
  await expect(page.getByText("Client absent")).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-25 : le détail d'une visite à venir propose modifier et annuler, pas le résultat", async ({
  page,
}) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/visites/${VISIT_ONE}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Appartement lumineux");
  await expect(page.getByRole("link", { name: "Modifier la visite" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Annuler la visite" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Renseigner le résultat" })).toHaveCount(0);
  await noHorizontalScroll(page);
});

test("B-26 : programmer une visite depuis une demande", async ({ page }) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/visites/nouvelle?demande=${INQUIRY_TWO}`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Programmer une visite" }),
  ).toBeVisible();
  await expect(page.getByLabel("Jour").first()).toHaveValue(/2026-/);
  await expect(page.getByLabel("Agent").first()).not.toHaveValue("");
  await noHorizontalScroll(page);
});

test("B-29 : annuler une visite avec un motif", async ({ page }) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/visites/${VISIT_ONE}/annuler`);
  await expect(page.getByRole("heading", { level: 1, name: "Annuler la visite" })).toBeVisible();
  await page.getByRole("button", { name: "Annuler la visite" }).click();
  await expect(page.getByText("La visite est annulée.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-67 : le résultat d'une visite future est refusé avant l'heure", async ({ page }) => {
  await loginManager(page);
  await page.goto(`/demo-habitat/visites/${VISIT_ONE}/resultat`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Résultat de la visite" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("status")
      .getByText("Le résultat ne peut être saisi qu'après l'heure de la visite."),
  ).toBeVisible();
  await noHorizontalScroll(page);
});
