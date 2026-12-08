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
  await page.goto("/demo-habitat/equipe");
  await page.waitForLoadState("networkidle");
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("B-43 : la liste de l'équipe montre membres et invitations", async ({ page }) => {
  await loginManager(page);
  await expect(page.getByRole("heading", { level: 1, name: "Équipe" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Agent Démo" }).first()).toBeVisible();
  await expect(page.getByText("Invitation en attente")).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-44 : inviter un membre et refuser une adresse déjà connue", async ({ page }) => {
  await loginManager(page);
  await page.goto("/demo-habitat/equipe/inviter");
  await expect(page.getByRole("heading", { level: 1, name: "Inviter un membre" })).toBeVisible();
  await page
    .getByLabel("Adresse e-mail")
    .first()
    .fill(`nouveau.membre-${Date.now()}@demo-dia.test`);
  await page.getByRole("button", { name: "Envoyer l'invitation" }).click();
  await expect(page.getByText("L'invitation est envoyée.", { exact: false })).toBeVisible();
  await page.getByLabel("Adresse e-mail").first().fill("agent@demo-dia.test");
  await page.getByRole("button", { name: "Envoyer l'invitation" }).click();
  await expect(
    page.getByText("Un membre ou une invitation utilise déjà cette adresse."),
  ).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-45 : changer le rôle d'un membre", async ({ page }) => {
  await loginManager(page);
  await page.getByRole("link", { name: "Agent Démo" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Modifier un membre" })).toBeVisible();
  await page.getByRole("combobox", { name: "Rôle" }).selectOption("secretary");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("Le membre est mis à jour.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});

test("B-45 : désactiver un membre demande une confirmation (ACC-04)", async ({ page }) => {
  await loginManager(page);
  await page.getByRole("link", { name: "Agent Démo" }).first().click();
  await page.getByRole("button", { name: "Désactiver le membre" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Désactiver ce membre ?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Confirmer la désactivation" }).click();
  await expect(page.getByText("Le membre est mis à jour.", { exact: false })).toBeVisible();
});

test("B-45 : le gestionnaire ne peut pas se désactiver lui-même", async ({ page }) => {
  await loginManager(page);
  await page.getByRole("link", { name: "Gestionnaire Démo" }).first().click();
  await expect(page.getByRole("button", { name: "Désactiver le membre" })).toBeDisabled();
  await expect(
    page.getByText("Vous ne pouvez pas vous désactiver vous-même.").first(),
  ).toBeVisible();
});

test("B-45 : renvoyer une invitation en attente", async ({ page }) => {
  await loginManager(page);
  await page.getByRole("link", { name: "nouvel.agent@demo-dia.test" }).first().click();
  await expect(
    page.getByRole("form", { name: "Modifier un membre" }).getByText("Invitation en attente"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Renvoyer l'invitation" }).click();
  await expect(page.getByText("L'invitation est renvoyée.", { exact: false })).toBeVisible();
  await noHorizontalScroll(page);
});
