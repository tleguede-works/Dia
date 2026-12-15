import { expect, test } from "@playwright/test";

const SITE = "http://demo-habitat.localhost:3000";
const APP = "http://app.localhost:3000";

// Conversion : raccourcis de recherche, filtres actifs, réassurance des formulaires et contact direct.
test("l'accueil propose une recherche immédiate par intention", async ({ page }) => {
  await page.goto(`${SITE}/`);
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Rechercher" })).toBeVisible();
  await main.getByRole("link", { name: "Location" }).click();
  await expect(page).toHaveURL(/\/biens\?transaction=rent$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Biens à louer et à vendre");
});

test("les filtres actifs sont visibles et se retirent un à un", async ({ page }) => {
  await page.goto(`${SITE}/biens?transaction=rent&price_max=200000`);
  const transaction = page.getByRole("button", {
    name: /Retirer le filtre Transaction Louer/,
  });
  const budget = page.getByRole("button", { name: /Retirer le filtre Budget maximum/ });
  await expect(transaction).toBeVisible();
  await expect(budget).toBeVisible();
  await transaction.click();
  await expect(page).not.toHaveURL(/transaction=rent/);
  await expect(page).toHaveURL(/price_max=200000/);
  await page.getByRole("button", { name: "Effacer les filtres" }).click();
  await expect(page).not.toHaveURL(/price_max/);
});

test("la fiche annonce le délai de réponse de l'agence", async ({ page }) => {
  await page.goto(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin`);
  await expect(page.getByText("Réponse de l'agence sous 24 h.")).toBeVisible();
});

test("le formulaire explique les champs obligatoires et propose WhatsApp", async ({ page }) => {
  await page.goto(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin/visite`);
  await expect(
    page.getByText("Les champs sans la mention « facultatif » sont obligatoires."),
  ).toBeVisible();
  await expect(page.getByText("L'agence vous répond sur WhatsApp sous 24 h.")).toBeVisible();
  await expect(page.getByLabel("Votre nom")).toHaveAttribute("required", "");
  await expect(page.getByLabel("Numéro WhatsApp")).toHaveAttribute("required", "");
  // Le pied de page a aussi un lien WhatsApp : on vise celui du contenu.
  const direct = page.getByRole("main").getByRole("link", { name: "Écrire sur WhatsApp" });
  await expect(direct).toBeVisible();
  await expect(direct).toHaveAttribute("href", /^https:\/\/wa\.me\/228/);
});

test("la confirmation garde un contact direct avec l'agence", async ({ page }) => {
  await page.goto(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin/visite/envoyee`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Votre demande de visite est envoyée",
  );
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Écrire sur WhatsApp" })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/228/,
  );
  await expect(main.getByRole("link", { name: "Appeler" })).toHaveAttribute("href", /^tel:\+228/);
});

test("la liste des visites permet d'en programmer une directement", async ({ page }) => {
  await page
    .context()
    .addCookies([{ name: "dia_demo_role", value: "manager", domain: "app.localhost", path: "/" }]);
  await page.goto(`${APP}/demo-habitat/visites`);
  await expect(page.getByRole("link", { name: "Programmer une visite" })).toBeVisible();
});
