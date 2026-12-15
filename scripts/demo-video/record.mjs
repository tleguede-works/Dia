// Enregistre les scènes de démonstration DIA (serveur local de production, source mock).
import { chromium } from "@playwright/test";
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const APP = process.env.DEMO_APP_URL ?? "http://app.localhost:3000";
const SITE = process.env.DEMO_SITE_URL ?? "http://demo-habitat.localhost:3000";
const ROOT = process.env.DEMO_VIDEO_DIR ?? path.join(os.tmpdir(), "dia-video");
const OUT = path.join(ROOT, "raw");
mkdirSync(OUT, { recursive: true });

const CURSOR = `(() => {
  const mount = () => {
    if (document.getElementById("__dia_cursor")) return;
    const style = document.createElement("style");
    style.textContent = \`
      #__dia_cursor { box-sizing: border-box; position: fixed; left: -12px; top: -12px; z-index: 2147483647; width: 24px; height: 24px; border-radius: 50%; background: rgba(28,24,19,.22); border: 2px solid #fff; box-shadow: 0 2px 10px rgba(0,0,0,.35); pointer-events: none; will-change: transform; transform: translate3d(-120px,-120px,0); transition: transform .45s cubic-bezier(.22,.61,.36,1); }
      #__dia_cursor.click { background: rgba(194,83,31,.55); box-shadow: 0 0 0 8px rgba(194,83,31,.18); }
    \`;
    document.documentElement.appendChild(style);
    const el = document.createElement("div");
    el.id = "__dia_cursor";
    document.documentElement.appendChild(el);
    window.addEventListener("mousemove", (e) => { el.style.transform = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)"; }, true);
    window.addEventListener("mousedown", () => { el.classList.add("click"); setTimeout(() => el.classList.remove("click"), 220); }, true);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();`;

const systemChrome =
  process.platform === "win32"
    ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
    : "/usr/bin/google-chrome";
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ?? (existsSync(systemChrome) ? systemChrome : undefined);

const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
});

function makeScene(name, { auth = true } = {}) {
  return browser
    .newContext({
      viewport: { width: 1600, height: 900 },
      recordVideo: { dir: OUT, size: { width: 1600, height: 900 } },
      deviceScaleFactor: 1,
    })
    .then(async (ctx) => {
      await ctx.addInitScript(CURSOR);
      if (auth) {
        await ctx.addCookies([
          { name: "dia_demo_role", value: "manager", domain: "app.localhost", path: "/" },
        ]);
      }
      const page = await ctx.newPage();
      await page.route("**/challenges.cloudflare.com/turnstile/v0/api.js*", (route) => {
        const onload = new URL(route.request().url()).searchParams.get("onload");
        route.fulfill({
          contentType: "text/javascript",
          body: `window.turnstile = { render: (el, o) => { setTimeout(() => o.callback("mock-turnstile-token"), 150); return "w"; }, remove() {}, reset() {}, getResponse: () => "mock-turnstile-token", isExpired: () => false }; ${onload ? `window["${onload}"] && window["${onload}"]();` : ""}`,
        });
      });
      const pos = { x: 820, y: 460 };
      const wait = (ms) => page.waitForTimeout(ms);
      async function glide(x, y, ms = 550) {
        // Le curseur suit la souris par transition CSS : un seul événement suffit et la vidéo reste fluide.
        await page.mouse.move(x, y);
        await wait(ms);
        pos.x = x;
        pos.y = y;
      }
      async function point(locator, opts = {}) {
        const el = locator.first();
        await el.waitFor({ state: "visible", timeout: 30000 });
        await el.scrollIntoViewIfNeeded();
        await wait(opts.pause ?? 250);
        const box = await el.boundingBox();
        if (!box) return;
        await glide(box.x + box.width / 2, box.y + box.height / 2, opts.ms ?? 520);
        await wait(opts.pause ?? 250);
      }
      async function click(locator, opts = {}) {
        const el = locator.first();
        await point(el, opts);
        await page.mouse.down();
        await wait(70);
        await page.mouse.up();
        await wait(opts.after ?? 500);
      }
      async function type(locator, text, delay = 38) {
        const el = locator.first();
        await click(el, { ms: 400, pause: 150, after: 150 });
        await el.pressSequentially(text, { delay });
        await wait(200);
      }
      async function scrollBy(dy, ms = 650) {
        await page.evaluate(
          (delta) => window.scrollTo({ top: window.scrollY + delta, behavior: "smooth" }),
          dy,
        );
        await wait(ms);
      }
      async function open(url) {
        await page.goto(url, { waitUntil: "load", timeout: 60000 });
        await page.waitForTimeout(450);
        await page.mouse.move(pos.x, pos.y);
      }
      async function done(targetMs) {
        const video = page.video();
        await ctx.close();
        const path = await video.path();
        return path;
      }
      return { ctx, page, wait, glide, point, click, type, scrollBy, open, done };
    });
}

const scenes = [
  {
    id: "02-site",
    target: 12400,
    async run({ page, wait, glide, point, open, scrollBy }) {
      await open(`${SITE}/`);
      await wait(600);
      await glide(560, 520, 650);
      await glide(620, 690, 650);
      await wait(350);
      await scrollBy(520, 750);
      await wait(700);
      await glide(900, 760, 650);
      await wait(500);
      await scrollBy(520, 700);
      await wait(500);
      await glide(700, 600, 650);
      await wait(500);
    },
  },
  {
    id: "03-recherche",
    target: 16000,
    async run({ page, wait, glide, point, click, open, scrollBy }) {
      await open(`${SITE}/biens?transaction=rent&price_max=200000`);
      await wait(900);
      await click(page.getByRole("button", { name: /Retirer le filtre Transaction Louer/ }), {
        ms: 550,
        pause: 250,
        after: 900,
      });
      await wait(600);
      await click(page.getByRole("button", { name: /Retirer le filtre Budget maximum/ }), {
        ms: 550,
        pause: 250,
        after: 900,
      });
      await wait(800);
      await glide(520, 520, 650);
      await wait(300);
      await scrollBy(320, 650);
      await wait(300);
      await glide(950, 620, 550);
      await wait(300);
      await scrollBy(340, 650);
      await wait(400);
    },
  },
  {
    id: "04-fiche",
    target: 13400,
    async run({ page, wait, glide, point, click, open, scrollBy }) {
      await open(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin`);
      await wait(900);
      await glide(600, 420, 750);
      await wait(450);
      await glide(1120, 440, 650);
      await wait(400);
      await point(page.getByRole("link", { name: "Demander une visite" }), { ms: 700, pause: 350 });
      await wait(500);
      await point(page.getByRole("link", { name: /WhatsApp/ }), { ms: 550, pause: 300 });
      await wait(400);
      await scrollBy(500, 700);
      await glide(760, 650, 600);
      await wait(450);
    },
  },
  {
    id: "05-visite",
    target: 13000,
    async run({ page, wait, glide, point, click, type, open }) {
      await open(`${SITE}/biens/DHA-0002/appartement-lumineux-a-tokoin/visite`);
      await wait(500);
      await type(page.getByLabel("Votre nom"), "Awa Kossi", 28);
      await type(page.getByLabel("Numéro WhatsApp"), "90 12 34 56", 28);
      await page.getByLabel("Moment de la journée").selectOption("afternoon");
      await type(
        page.getByLabel("Votre message (facultatif)"),
        "Je souhaite visiter cet appartement cette semaine.",
        12,
      );
      await click(page.getByText("J'accepte que l'agence me contacte au sujet de cette demande."), {
        ms: 480,
        after: 250,
      });
      await wait(300);
      await click(page.getByRole("button", { name: "Envoyer ma demande de visite" }), {
        ms: 550,
        pause: 200,
        after: 900,
      });
      await page.waitForURL(/\/visite\/envoyee$/, { timeout: 20000 });
      await wait(800);
      await glide(820, 520, 550);
      await wait(500);
    },
  },
  {
    id: "06-connexion",
    target: 14200,
    auth: false,
    async run({ page, wait, glide, point, click, type, open, scrollBy }) {
      await open(`${APP}/connexion`);
      await wait(500);
      await type(page.getByLabel("Adresse e-mail"), "gestionnaire@demo-dia.test", 22);
      await type(page.getByLabel("Mot de passe"), "Demo-Dia-2026", 24);
      await click(page.getByRole("button", { name: "Se connecter" }), {
        ms: 500,
        pause: 200,
        after: 900,
      });
      await page.waitForURL(/\/(choisir-agence|demo-habitat)/, { timeout: 30000 });
      await wait(550);
      if (page.url().includes("choisir-agence")) {
        await click(page.getByRole("link", { name: /Demo Habitat/ }), {
          ms: 550,
          pause: 250,
          after: 800,
        });
        await page.waitForURL(/\/demo-habitat$/, { timeout: 30000 });
      }
      await wait(600);
      await point(page.getByRole("link", { name: /Nouvelles demandes/ }), { ms: 550, pause: 250 });
      await wait(400);
      await scrollBy(320, 550);
      await wait(400);
    },
  },
  {
    id: "07-biens",
    target: 16800,
    async run({ page, wait, glide, point, click, type, open, scrollBy }) {
      await open(`${APP}/demo-habitat/biens`);
      await wait(500);
      await glide(500, 380, 550);
      await wait(250);
      await glide(980, 420, 600);
      await wait(400);
      await click(
        page.getByRole("link").filter({ hasText: "Appartement lumineux à Tokoin" }).first(),
        { ms: 550, pause: 250, after: 800 },
      );
      await wait(500);
      await glide(520, 450, 650);
      await wait(450);
      await glide(1050, 480, 600);
      await wait(350);
      await click(page.getByRole("link", { name: "Modifier" }), {
        ms: 500,
        pause: 200,
        after: 700,
      });
      await wait(500);
      await point(page.getByText("Informations", { exact: true }).first(), { ms: 480, pause: 200 });
      await wait(350);
      await scrollBy(280, 480);
      await wait(450);
    },
  },
  {
    id: "08-demandes",
    target: 12400,
    async run({ page, wait, glide, point, click, open, scrollBy }) {
      await open(`${APP}/demo-habitat/demandes`);
      await wait(700);
      await click(page.getByRole("link", { name: "Visiteur Démo Un" }).first(), {
        ms: 600,
        pause: 300,
        after: 1100,
      });
      await wait(600);
      await point(page.getByRole("link", { name: /Traiter la demande|Qualifier|Refuser|Clore/ }), {
        ms: 600,
        pause: 300,
      });
      await wait(600);
      await open(`${APP}/demo-habitat/visites`);
      await wait(600);
      await click(page.locator("a.cell-link").first(), { ms: 600, pause: 300, after: 1000 });
      await wait(700);
      await glide(950, 600, 650);
      await wait(600);
    },
  },
  {
    id: "09-contacts",
    target: 10200,
    async run({ page, wait, glide, point, click, open, scrollBy }) {
      await open(`${APP}/demo-habitat/contacts`);
      await wait(700);
      await click(page.getByRole("link", { name: "Visiteur Démo Deux" }).first(), {
        ms: 600,
        pause: 300,
        after: 1100,
      });
      await wait(700);
      await scrollBy(300, 700);
      await glide(760, 620, 650);
      await wait(650);
    },
  },
  {
    id: "10-catalogue",
    target: 16000,
    async run({ page, wait, glide, point, click, open, scrollBy }) {
      await open(`${APP}/demo-habitat/catalogue`);
      await wait(350);
      await glide(620, 500, 450);
      await wait(200);
      await click(page.getByRole("link", { name: /Quartiers/ }), {
        ms: 400,
        pause: 150,
        after: 600,
      });
      await wait(350);
      await open(`${APP}/demo-habitat/equipe`);
      await wait(350);
      await point(page.getByRole("link", { name: /Inviter un membre/ }), { ms: 400, pause: 150 });
      await wait(250);
      await open(`${APP}/demo-habitat/reglages`);
      await wait(400);
      await glide(560, 360, 450);
      await wait(200);
      await click(page.getByRole("main").getByRole("link", { name: "Visites", exact: true }), {
        ms: 450,
        pause: 150,
        after: 800,
      });
      await wait(600);
      await scrollBy(180, 450);
      await wait(300);
    },
  },
];

const only = process.env.DEMO_ONLY?.split(",").filter(Boolean);
const selectedScenes = only ? scenes.filter((scene) => only.includes(scene.id)) : scenes;

const results = [];
for (const scene of selectedScenes) {
  const s = await makeScene(scene.id, { auth: scene.auth !== false });
  const started = Date.now();
  try {
    await scene.run(s);
  } catch (error) {
    console.error("SCENE ERROR", scene.id, error.message);
    await s.page.screenshot({ path: `${OUT}/${scene.id}-error.png` }).catch(() => {});
  }
  const elapsed = Date.now() - started;
  const remaining = scene.target - elapsed;
  if (remaining > 0) await s.wait(remaining);
  const recorded = await s.done();
  const output = path.join(OUT, `${scene.id}.webm`);
  copyFileSync(recorded, output);
  results.push({ id: scene.id, path: output, elapsed, target: scene.target });
  console.log(scene.id, "elapsed", elapsed, "target", scene.target, output);
}
await browser.close();
writeFileSync(path.join(ROOT, "raw-map.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results));
