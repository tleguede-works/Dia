import { expect, test, type Page } from "@playwright/test";

const SITE = "http://demo-habitat.localhost:3000";
const FONCIER = "http://demo-foncier.localhost:3000";

// Chaque test utilise un numéro unique : les limites de débit (5 par numéro et par heure) comptent
// entre les tours (testing.md §E2E Scope).
const CONSENT = "J'accepte que l'agence me contacte au sujet de cette demande.";
const unique = () =>
  `9${Math.floor(Math.random() * 4)}${String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")}`;

// Le widget Cloudflare est simulé : il appelle le rappel avec le jeton fictif que la source `mock`
// accepte (aucun appel réseau, test déterministe).
async function stubTurnstile(page: Page) {
  // Une IP distincte par test : la limite de 20 envois par IP et par heure ne doit pas lier les tests.
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `198.51.100.${Math.floor(Math.random() * 250)}`,
  });
  await page.route("**/challenges.cloudflare.com/turnstile/v0/api.js*", (route) => {
    const onload = new URL(route.request().url()).searchParams.get("onload");
    route.fulfill({
      contentType: "text/javascript",
      body: `window.turnstile = { render: (el, o) => { setTimeout(() => o.callback("mock-turnstile-token"), 20); return "w"; }, remove() {}, reset() {}, getResponse: () => "mock-turnstile-token", isExpired: () => false };
        ${onload ? `window["${onload}"] && window["${onload}"]();` : ""}`,
    });
  });
}

test("envoie une demande de visite sans compte et annonce le délai de réponse (PUB-07)", async ({
  page,
}) => {
  await stubTurnstile(page);
  await page.goto(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin/visite`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Demander une visite");
  await page.getByLabel("Votre nom").fill("Visiteur Démo E2E");
  await page.getByLabel("Numéro WhatsApp").fill(unique());
  await page.getByLabel("Moment de la journée").selectOption("morning");
  await page.getByText(CONSENT).click();
  await page.waitForTimeout(150);
  await page.getByRole("button", { name: "Envoyer ma demande de visite" }).click();
  await expect(page).toHaveURL(/\/visite\/envoyee$/);
  await expect(
    page.getByRole("heading", { name: "Votre demande de visite est envoyée" }),
  ).toBeVisible();
  await expect(
    page.getByText(/sous 24 h\. On ne paie jamais avant d'avoir visité\./),
  ).toBeVisible();
});

test("envoie une question sur un bien (PUB-06)", async ({ page }) => {
  await stubTurnstile(page);
  await page.goto(`${SITE}/biens/DHA-0003/maison-familiale-a-agoe/question`);
  await page.getByLabel("Votre nom").fill("Visiteur Démo E2E");
  await page.getByLabel("Numéro WhatsApp").fill(unique());
  await page.getByLabel("Votre message (facultatif)").fill("Le prix est-il négociable ?");
  await page.getByText(CONSENT).click();
  await page.waitForTimeout(150);
  await page.getByRole("button", { name: "Envoyer ma question" }).click();
  await expect(page).toHaveURL(/\/question\/envoyee$/);
  await expect(page.getByRole("heading", { name: "Votre question est envoyée" })).toBeVisible();
});

test("signale chaque champ invalide sous le champ et garde la saisie", async ({ page }) => {
  await page.goto(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin/question`);
  await page.getByLabel("Votre nom").fill("A");
  await page.getByLabel("Numéro WhatsApp").fill("90 00");
  await page.getByRole("button", { name: "Envoyer ma question" }).click();
  await expect(page.getByText("Entrez votre nom (2 à 80 caractères).")).toBeVisible();
  await expect(page.getByText("Ce numéro est incomplet. Exemple : 90 00 00 00.")).toBeVisible();
  await expect(page.getByText("Cochez la case pour envoyer votre demande.")).toBeVisible();
  await expect(page.getByLabel("Votre nom")).toHaveValue("A");
  await expect(page).toHaveURL(/\/question$/);
});

test("refuse la sixième demande d'un même numéro dans l'heure", async ({ page }) => {
  test.setTimeout(90_000); // six envois de suite
  const phone = unique();
  await stubTurnstile(page);
  for (let i = 1; i <= 6; i++) {
    await page.goto(`${SITE}/biens/DHA-0003/maison-familiale-a-agoe/question`);
    await page.getByLabel("Votre nom").fill("Visiteur Limite");
    await page.getByLabel("Numéro WhatsApp").fill(phone);
    await page.getByText(CONSENT).click();
    await page.waitForTimeout(150);
    await page.getByRole("button", { name: "Envoyer ma question" }).click();
    if (i < 6) await expect(page).toHaveURL(/\/question\/envoyee$/);
  }
  await expect(page.getByText("Trop de demandes, réessayez dans une heure.")).toBeVisible();
  await expect(page).toHaveURL(/\/question$/);
});

test("renvoie la demande de visite vers la question quand l'agence n'offre que le contact (VIS-10)", async ({
  page,
}) => {
  await page.goto(`${FONCIER}/biens/DFO-0001/terrain-de-600-m-a-sagbado/visite`);
  await expect(page.getByRole("heading", { name: "Poser une question" })).toBeVisible({
    timeout: 15_000,
  });
  expect(new URL(page.url()).pathname).toMatch(/\/question$/);
});

test("redirige un slug différent vers le bon (H.10)", async ({ page }) => {
  await page.goto(`${SITE}/biens/DHA-0002/ancien-slug`);
  await expect(page).toHaveURL(/\/biens\/DHA-0002\/appartement-lumineux-a-tokoin$/);
});
