import { expect, test, type Page } from "@playwright/test";

const ACCOUNTS = {
  manager: "gestionnaire@demo-dia.test",
  secretary: "secretariat@demo-dia.test",
  agent: "agent@demo-dia.test",
};
const DRAFT = "00000000-0000-4000-8000-000000000101";
const STALE = "00000000-0000-4000-8000-000000000107";

async function login(page: Page, role: keyof typeof ACCOUNTS, agency = "demo-habitat") {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(ACCOUNTS[role]);
  await page.getByLabel("Mot de passe").fill("Demo-Dia-2026");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL(/\/(demo-habitat|choisir-agence)$/);
  if (page.url().endsWith("choisir-agence"))
    await page
      .getByRole("link", { name: new RegExp(agency, "i") })
      .or(page.getByRole("link", { name: /Demo Habitat/ }))
      .first()
      .click();
  await page.waitForURL(new RegExp(`/${agency}$`));
}

async function noHorizontalScroll(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(0);
}

test("B-10 : liste des biens en cartes, filtre par statut dans l'URL, sans défilement horizontal", async ({
  page,
}) => {
  await login(page, "secretary");
  await page.goto("/demo-habitat/biens");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Biens");
  await expect(page.getByText("Appartement lumineux à Tokoin")).toBeVisible();
  await noHorizontalScroll(page);
  await page.goto("/demo-habitat/biens?statut=draft");
  await expect(page.getByText("Villa en cours de rédaction")).toBeVisible();
  await expect(page.getByText("Appartement lumineux à Tokoin")).toHaveCount(0);
});

test("B-10 : un statut sans bien montre un état vide avec « Effacer le filtre »", async ({
  page,
}) => {
  await login(page, "manager");
  await page.goto("/demo-foncier/biens?statut=reserved");
  await expect(page.getByText("Aucun bien dans ce statut")).toBeVisible();
  await expect(page.getByRole("link", { name: "Effacer le filtre" })).toBeVisible();
});

test("B-10 : l'action « Nouveau bien » reste visible sous le pouce sur téléphone", async ({
  page,
}, info) => {
  await login(page, "secretary");
  await page.goto("/demo-habitat/biens");
  const create = page.getByRole("link", { name: "Nouveau bien" });
  await expect(create.last()).toBeVisible();
  if (info.project.name === "mobile-360") {
    const box = await create.last().boundingBox();
    expect(box!.y + box!.height).toBeGreaterThan(400);
  }
});

test("B-11 : le gestionnaire publie, le secrétariat ne le peut pas (G.2)", async ({ page }) => {
  await login(page, "secretary");
  await page.goto(`/demo-habitat/biens/${DRAFT}`);
  await expect(page.getByRole("button", { name: "Publier" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Modifier" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Archiver" })).toHaveCount(0);
});

test("B-11 : publier un brouillon incomplet est refusé avec la liste de ce qui manque (F.1)", async ({
  page,
}) => {
  await login(page, "manager");
  await page.goto(`/demo-habitat/biens/${DRAFT}`);
  await page.getByRole("button", { name: "Publier" }).click();
  await page.getByRole("button", { name: "Publier le bien" }).click();
  await expect(page.getByText(/ne peut pas être publié : un prix/)).toBeVisible();
});

test("B-11 : l'adresse exacte n'apparaît qu'à qui y a droit (TRA-03)", async ({ page }) => {
  await login(page, "agent");
  await page.goto("/demo-habitat/biens/00000000-0000-4000-8000-000000000102");
  await expect(page.getByText("Rue des Tests Privés")).toBeVisible();
  await page.goto("/demo-habitat/biens/00000000-0000-4000-8000-000000000103");
  await expect(page.getByText("Rue des Tests Privés")).toHaveCount(0);
});

test("B-11 : un bien périmé montre l'avertissement et propose de confirmer", async ({ page }) => {
  await login(page, "secretary");
  await page.goto(`/demo-habitat/biens/${STALE}`);
  await expect(page.getByText("Ce bien est à reconfirmer")).toBeVisible();
  await expect(page.getByRole("link", { name: "Confirmer la disponibilité" })).toBeVisible();
});

test("B-12 : l'assistant valide chaque étape avant la suivante, puis enregistre", async ({
  page,
}) => {
  test.setTimeout(90_000); // cinq étapes, rendues à la première visite par le serveur de développement
  await login(page, "secretary");
  await page.goto("/demo-habitat/biens/nouveau");
  await page.getByRole("button", { name: "Étape suivante" }).click();
  await expect(page.getByText("Ce champ est obligatoire.").first()).toBeVisible();
  await page.getByLabel("Titre de l'annonce").fill("Villa de test à Bè");
  await page.getByText("Vente", { exact: true }).click();
  await page.getByLabel("Type de bien").selectOption({ label: "Villa" });
  await page.getByLabel("Quartier").selectOption({ label: "Bè" });
  await page.getByLabel("Prix").fill("25000000");
  await page.getByLabel("Périodicité").selectOption({ label: "Prix unique" });
  for (let i = 2; i <= 5; i++) {
    await page.getByRole("button", { name: "Étape suivante" }).click();
    await expect(page.getByText(`Étape ${i} sur 5`)).toBeVisible();
  }
  await page.getByRole("button", { name: "Enregistrer le bien" }).click();
  await expect(page).toHaveURL(/\/demo-habitat\/biens$/);
});

test("B-12 : sans droit de création, l'agent obtient E-02 (appel direct)", async ({ page }) => {
  await login(page, "agent");
  await page.goto("/demo-habitat/biens/nouveau");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/pas accès/);
});

test("B-15 : l'agent ne voit à confirmer que ses biens", async ({ page }) => {
  await login(page, "agent");
  await page.goto("/demo-habitat/biens/a-confirmer");
  await expect(page.getByText("Studio à Kégué")).toBeVisible();
  await login(page, "manager");
  await page.goto("/demo-habitat/biens/a-confirmer");
  await expect(page.getByText("Studio à Kégué")).toBeVisible();
});

test("B-14 : la mise en avant demande une date et appartient au gestionnaire", async ({ page }) => {
  await login(page, "secretary");
  await page.goto("/demo-habitat/biens/00000000-0000-4000-8000-000000000103/mise-en-avant");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/pas accès/);
  await login(page, "manager");
  await page.goto("/demo-habitat/biens/00000000-0000-4000-8000-000000000103/mise-en-avant");
  await page.getByRole("button", { name: "Mettre en avant ce bien" }).click();
  await expect(page.getByText("Ce champ est obligatoire.")).toBeVisible();
});

test("B-16 : confirmer la disponibilité demande une réponse", async ({ page }) => {
  await login(page, "secretary");
  await page.goto(`/demo-habitat/biens/${STALE}/confirmer`);
  await page.getByRole("button", { name: "Enregistrer la réponse" }).click();
  await expect(page.getByText(/obligatoire|Choisissez/).first()).toBeVisible();
});
