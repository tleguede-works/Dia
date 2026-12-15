import { expect, test } from "@playwright/test";

const SITE = "http://demo-habitat.localhost:3000";

// TRA-01 : une page système a un titre, une phrase et une sortie claire ; jamais de défilement
// horizontal à 360 px (TRA-05).
const PAGES = [
  { name: "E-02 accès refusé", url: "/systeme/acces-refuse", title: /pas accès/ },
  { name: "E-03 erreur serveur", url: "/systeme/erreur", title: /problème est survenu/ },
  { name: "E-04 maintenance", url: "/systeme/maintenance", title: /Maintenance en cours/ },
  { name: "E-05 lien expiré", url: "/systeme/lien-invalide", title: /lien n'est plus valide/ },
];

for (const { name, url, title } of PAGES) {
  test(`affiche ${name} avec un titre et une action`, async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page.getByRole("link").first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("renvoie E-01 (404) pour une adresse inconnue du domaine applicatif", async ({ page }) => {
  // Deux segments : un segment seul correspond au motif /[agence] (agence inconnue → accès refusé).
  const response = await page.goto("/cette-page-n-existe-pas/introuvable");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/introuvable/);
});

test("renvoie E-01 (404) pour une adresse inconnue d'un site d'agence", async ({ page }) => {
  const response = await page.goto(`${SITE}/biens/inconnu`);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Retourner à l'accueil" })).toBeVisible();
});
