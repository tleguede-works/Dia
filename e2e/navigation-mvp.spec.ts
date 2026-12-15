import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Demo-Dia-2026";
const PUBLIC_HOST = "http://demo-habitat.localhost:3000";
const PROPERTY = "00000000-0000-4000-8000-000000000102";
const STALE_PROPERTY = "00000000-0000-4000-8000-000000000107";
const INQUIRY = "00000000-0000-4000-8000-002100000001";
const VISIT = "00000000-0000-4000-8000-002200000001";
const CONTACT = "00000000-0000-4000-8000-002000000001";
const AGENT = "00000000-0000-4000-8000-001100000004";

const PUBLIC_ROUTES = [
  "/",
  "/biens",
  "/biens/DHA-0002/appartement-lumineux-a-tokoin",
  "/biens/DHA-0002/appartement-lumineux-a-tokoin/photos",
  "/biens/DHA-0002/appartement-lumineux-a-tokoin/question",
  "/biens/DHA-0002/appartement-lumineux-a-tokoin/question/envoyee",
  "/biens/DHA-0002/appartement-lumineux-a-tokoin/visite",
  "/biens/DHA-0002/appartement-lumineux-a-tokoin/visite/envoyee",
  "/contact",
  "/mentions-legales",
  "/confidentialite",
  "/conditions",
];

const APP_ROUTES = [
  "/connexion",
  "/connexion/mot-de-passe-oublie",
  "/connexion/nouveau-mot-de-passe/valide",
  "/invitation/valide",
  "/systeme/acces-refuse",
  "/systeme/erreur",
  "/systeme/lien-invalide",
  "/systeme/maintenance",
];

const MANAGER_ROUTES = [
  "/demo-habitat",
  "/demo-habitat/premiers-pas",
  "/demo-habitat/profil",
  "/demo-habitat/profil/modifier",
  "/demo-habitat/notifications",
  "/demo-habitat/biens",
  `/demo-habitat/biens/${PROPERTY}`,
  "/demo-habitat/biens/nouveau",
  `/demo-habitat/biens/${PROPERTY}/modifier`,
  `/demo-habitat/biens/${PROPERTY}/mettre-en-avant`,
  "/demo-habitat/biens/a-confirmer",
  `/demo-habitat/biens/${STALE_PROPERTY}/confirmer`,
  "/demo-habitat/demandes",
  `/demo-habitat/demandes/${INQUIRY}`,
  `/demo-habitat/demandes/${INQUIRY}/traiter`,
  "/demo-habitat/visites",
  `/demo-habitat/visites/${VISIT}`,
  `/demo-habitat/visites/nouvelle?demande=${INQUIRY}`,
  `/demo-habitat/visites/${VISIT}/modifier`,
  `/demo-habitat/visites/${VISIT}/annuler`,
  `/demo-habitat/visites/${VISIT}/resultat`,
  "/demo-habitat/contacts",
  `/demo-habitat/contacts/${CONTACT}`,
  "/demo-habitat/contacts/nouveau",
  `/demo-habitat/contacts/${CONTACT}/modifier`,
  `/demo-habitat/contacts/${CONTACT}/etape`,
  `/demo-habitat/contacts/${CONTACT}/anonymiser`,
  "/demo-habitat/catalogue",
  "/demo-habitat/catalogue/types/nouveau",
  "/demo-habitat/catalogue/caracteristiques",
  "/demo-habitat/catalogue/caracteristiques/nouveau",
  "/demo-habitat/catalogue/quartiers",
  "/demo-habitat/catalogue/quartiers/nouveau",
  "/demo-habitat/equipe",
  "/demo-habitat/equipe/inviter",
  `/demo-habitat/equipe/${AGENT}`,
  "/demo-habitat/reglages",
  "/demo-habitat/reglages/domaine",
  "/demo-habitat/reglages/visites",
  "/demo-habitat/reglages/textes-legaux",
  "/choisir-agence",
];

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
}

async function expectScreen(page: Page, url: string) {
  await page.goto(url, { waitUntil: "load" });
  const title = page.getByRole("heading").first();
  await expect(title, url).toBeVisible();
  await expect(title, url).not.toContainText(/introuvable/i);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, url).toBeLessThanOrEqual(0);
}

test("section C : les écrans publics s'ouvrent (P-01 à P-11, C-08)", async ({ page }) => {
  test.setTimeout(240_000); // une quinzaine d'écrans enchaînés
  for (const route of PUBLIC_ROUTES) await expectScreen(page, `${PUBLIC_HOST}${route}`);
  await page.goto(PUBLIC_HOST);
  const menuButton = page.getByRole("button", { name: "Ouvrir le menu" });
  if ((await menuButton.count()) > 0) await menuButton.first().click();
  await expect(page.getByRole("navigation", { name: /Navigation|Menu/ }).first()).toBeVisible();
});

test("section C : les écrans d'accès et système s'ouvrent (B-01, B-03, B-04, E-01 à E-05)", async ({
  page,
}) => {
  for (const route of APP_ROUTES) await expectScreen(page, route);
});

test("section C : les écrans du back-office s'ouvrent (B-05 à B-68)", async ({ page }) => {
  test.setTimeout(240_000); // une quarantaine d'écrans enchaînés
  await loginManager(page);
  for (const route of MANAGER_ROUTES) await expectScreen(page, route);
  // E-01 : un identifiant de bien inconnu donne la page introuvable.
  await page.goto("/demo-habitat/biens/00000000-0000-4000-8000-999999999999");
  await expect(page.getByRole("heading").first()).toContainText("introuvable");
});
