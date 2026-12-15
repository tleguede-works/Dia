import { expect, test, type Page } from "@playwright/test";

const SITE = "http://demo-habitat.localhost:3000";
const FONCIER = "http://demo-foncier.localhost:3000";
const MIN_TARGET_PX = 44;

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

async function smallTargets(page: Page) {
  return page.$$eval(
    "main a[href], main button, header a[href], header button",
    (els, min) =>
      els
        .filter((el) => !(el.getRootNode() instanceof ShadowRoot))
        .map((el) => ({
          name: el.textContent?.trim().slice(0, 30),
          h: el.getBoundingClientRect().height,
        }))
        .filter((t) => t.h > 0 && t.h < min),
    MIN_TARGET_PX,
  );
}

// TRA-05, PUB-01 à PUB-05, PUB-11, PUB-13 : le site d'une agence se parcourt sans défilement
// horizontal et avec des cibles de 44 px.
test("l'accueil montre l'agence, ses rubriques et ne déborde pas", async ({ page }) => {
  await page.goto(`${SITE}/`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Demo Habitat" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "À la une" })).toBeVisible();
  await noHorizontalScroll(page);
  expect(await smallTargets(page)).toEqual([]);
});

test("la recherche garde ses filtres dans l'URL et masque les biens non visibles", async ({
  page,
}) => {
  await page.goto(`${SITE}/biens?transaction=rent&sort=price_asc`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Biens/);
  await expect(page.getByText("Studio à Kégué")).toBeVisible();
  await expect(page.getByText("Villa d'angle à Adidogomé")).toHaveCount(0);
  await expect(page.getByText("Maison louée à Totsi")).toHaveCount(0);
  await noHorizontalScroll(page);
  expect(await smallTargets(page)).toEqual([]);
});

test("la recherche sans résultat propose d'effacer les filtres", async ({ page }) => {
  await page.goto(`${SITE}/biens?transaction=sale&price_max=1000`);
  await expect(page.getByText("Aucun bien ne correspond à votre recherche")).toBeVisible();
  await expect(page.getByRole("link", { name: "Effacer les filtres" })).toBeVisible();
});

test("la fiche montre prix, conditions, confiance et contact sans clic", async ({ page }) => {
  await page.goto(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Appartement lumineux à Tokoin");
  await expect(page.getByText(/150.000.FCFA/)).toBeVisible();
  await expect(page.getByText("On ne paie jamais avant d'avoir visité.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Demander une visite" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: /WhatsApp/ })).toBeVisible();
  await noHorizontalScroll(page);
  expect(await smallTargets(page)).toEqual([]);
});

// PUB-09, TRA-07 : une vue est comptée après le rendu, sans cookie ni identifiant de session.
test("la fiche compte une vue après le rendu, sans cookie", async ({ page }) => {
  const tracked: string[] = [];
  page.on("request", (req) => {
    if (req.url().endsWith("/api/track")) tracked.push(req.postData() ?? "");
  });
  await page.goto(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin`);
  await expect.poll(() => tracked.some((body) => body.includes('"kind":"view"'))).toBe(true);
  await expect.poll(() => tracked.filter((body) => body.includes('"kind":"view"')).length).toBe(1);
  const cookies = await page.context().cookies(SITE);
  expect(cookies).toEqual([]);
});

test("la fiche n'envoie jamais l'adresse exacte (TRA-03)", async ({ request }) => {
  const html = await (
    await request.get(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin`)
  ).text();
  expect(html).not.toContain("Rue des Tests Privés");
  expect(html).not.toContain("Portail bleu");
});

test("un bien réservé n'a pas d'action de visite (PUB-13)", async ({ page }) => {
  await page.goto(`${SITE}/biens/DHA-0009/x`);
  await expect(page.getByRole("main").getByText("Réservé").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Demander une visite" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Poser une question" })).toBeVisible();
});

test("une agence en contact seul propose une question, pas une visite", async ({ page }) => {
  await page.goto(`${FONCIER}/biens/DFO-0001/x`);
  await expect(page.getByRole("link", { name: "Poser une question" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Demander une visite" })).toHaveCount(0);
});

test("un bien masqué (J+45) ou d'une autre agence donne E-01", async ({ page }) => {
  await page.goto(`${SITE}/biens/DHA-0008/x`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/introuvable/);
  await page.goto(`${FONCIER}/biens/DHA-0002/x`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/introuvable/);
});

test("une agence ne montre que ses biens", async ({ page }) => {
  await page.goto(`${FONCIER}/biens`);
  await expect(page.getByText("Terrain de 600 m² à Sagbado")).toBeVisible();
  await expect(page.getByText("Appartement lumineux à Tokoin")).toHaveCount(0);
});

for (const [name, path, heading] of [
  ["contact", "/contact", /Contacter/],
  ["mentions légales", "/mentions-legales", /Mentions légales/],
  ["confidentialité", "/confidentialite", /confidentialité/],
  ["conditions", "/conditions", /Conditions/],
] as const) {
  test(`affiche la page ${name} sans défilement horizontal`, async ({ page }) => {
    await page.goto(`${SITE}${path}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await noHorizontalScroll(page);
  });
}
