import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const ROOT = process.env.DEMO_VIDEO_DIR ?? path.join(os.tmpdir(), "dia-video");
const ASSETS = path.join(ROOT, "assets");
fs.mkdirSync(ASSETS, { recursive: true });
const figtree = fs.readFileSync("design/fonts/figtree-latin.woff2").toString("base64");
const fraunces = fs.readFileSync("design/fonts/fraunces-latin.woff2").toString("base64");
const FONTS = `@font-face{font-family:Figtree;src:url(data:font/woff2;base64,${figtree}) format('woff2');font-weight:300 900;font-style:normal}@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${fraunces}) format('woff2');font-weight:100 900;font-style:normal}`;
const C = {
  surface100: "#FAF5EC",
  surface200: "#F1E9DA",
  raised: "#FFFDF8",
  ink: "#1C1813",
  muted: "#5A5143",
  line: "#E3D8C3",
  brand: "#22386B",
  terre: "#C2531F",
  ochre: "#E2A12B",
};
const motif = (id) =>
  `<svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 1080"><defs><pattern id="${id}" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="${C.surface100}"/><circle cx="60" cy="60" r="51" fill="${C.brand}"/><circle cx="60" cy="60" r="36" fill="${C.terre}"/><circle cx="60" cy="60" r="18" fill="${C.ochre}"/></pattern></defs><rect width="800" height="1080" fill="url(#${id})"/></svg>`;
const logo = `<div class="logo">DIA<i></i></div>`;
const baseCss = `${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1920px;height:1080px;overflow:hidden}
body{font-family:Figtree,sans-serif;background:${C.surface100};color:${C.ink}}
.logo{font-family:Fraunces,serif;font-weight:700;font-size:64px;display:flex;align-items:center;gap:14px;letter-spacing:-.02em}
.logo i{width:22px;height:22px;border-radius:50%;background:${C.terre};border:4px solid ${C.ochre};display:block}
.card{position:relative;width:1920px;height:1080px;padding:110px 140px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.card .pattern{position:absolute;top:0;right:0;width:760px;height:1080px;overflow:hidden}
.card .pattern::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,${C.surface100} 0%,rgba(250,245,236,0) 28%)}
.card .copy{position:relative;z-index:2;max-width:1080px;display:flex;flex-direction:column;gap:28px}
.eyebrow{font-size:24px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${C.terre}}
h1{font-family:Fraunces,serif;font-weight:600;font-size:112px;line-height:1.02;letter-spacing:-.03em}
h1 em{font-style:italic;color:${C.brand}}
.lead{font-size:36px;line-height:1.35;color:${C.muted};max-width:860px}
.foot{position:relative;z-index:2;display:flex;align-items:center;gap:22px;font-size:24px;color:${C.muted}}
.foot .dot{width:10px;height:10px;border-radius:50%;background:${C.ochre}}
.foot strong{color:${C.ink};font-weight:700}
.badge{display:inline-flex;align-items:center;gap:12px;width:max-content;padding:12px 22px;border-radius:999px;background:${C.raised};border:1px solid ${C.line};font-size:24px;font-weight:600;color:${C.ink}}
.overlay{width:1920px;height:1080px;position:relative;background:transparent}
.lower{position:absolute;left:64px;bottom:56px;display:flex;align-items:center;gap:16px;padding:14px 26px 14px 18px;border-radius:999px;background:rgba(255,253,248,.96);box-shadow:0 10px 30px rgba(28,24,19,.16), 0 2px 6px rgba(28,24,19,.08);border:1px solid ${C.line};font-size:26px;font-weight:600;color:${C.ink}}
.lower .num{display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:42px;border-radius:50%;background:${C.brand};color:${C.raised};font-size:20px;font-weight:700}
.lower .sep{width:1px;height:26px;background:${C.line}}
.lower .cat{color:${C.muted};font-weight:500}
`;
const cards = {
  title: `<div class="card"><div class="pattern">${motif("m1")}</div>
    <div style="position:relative;z-index:2">${logo}</div>
    <div class="copy"><div class="badge"><span style="width:10px;height:10px;border-radius:50%;background:${C.terre};display:inline-block"></span>Plateforme immobilière · Togo</div>
    <h1>Le site public et le <em>back-office</em> de votre agence, réunis.</h1>
    <p class="lead">Présentation de DIA : publiez vos biens, recevez les demandes de visite et suivez chaque client au même endroit.</p></div>
    <div class="foot"><span class="dot"></span><strong>Site public</strong> · Recherche, fiche, visite sans compte <span style="opacity:.4">|</span> <strong>Espace agence</strong> · Biens, demandes, visites, contacts</div>
    </div>`,
  outro: `<div class="card"><div class="pattern">${motif("m2")}</div>
    <div style="position:relative;z-index:2">${logo}</div>
    <div class="copy"><div class="eyebrow">Présentation DIA</div>
    <h1>Présentez vos biens.<br/>Répondez <em>plus vite</em>.</h1>
    <p class="lead">Un site public clair pour vos clients, un espace de gestion simple pour votre équipe.</p></div>
    <div class="foot"><span class="dot"></span>Démonstration réalisée sur des données fictives <span style="opacity:.4">|</span> <strong>DIA</strong></div>
    </div>`,
};
const lowers = [
  ["01", "Site public", "Accueil"],
  ["02", "Site public", "Recherche de biens"],
  ["03", "Site public", "Fiche d'un bien"],
  ["04", "Site public", "Demande de visite sans compte"],
  ["05", "Espace agence", "Connexion et tableau de bord"],
  ["06", "Espace agence", "Gestion des biens"],
  ["07", "Espace agence", "Demandes et visites"],
  ["08", "Espace agence", "Contacts"],
  ["09", "Espace agence", "Catalogue, équipe et réglages"],
];
const systemChrome =
  process.platform === "win32"
    ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
    : "/usr/bin/google-chrome";
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ?? (fs.existsSync(systemChrome) ? systemChrome : undefined);
const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
for (const [name, html] of Object.entries(cards)) {
  await page.setContent(`<style>${baseCss}</style>${html}`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(ASSETS, `${name}.png`) });
}
for (const [num, cat, title] of lowers) {
  const html = `<style>${baseCss}html,body{background:transparent !important}</style><div class="overlay"><div class="lower"><span class="num">${num}</span><span>${title}</span><span class="sep"></span><span class="cat">${cat}</span></div></div>`;
  await page.setContent(html);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(ASSETS, `lower-${num}.png`), omitBackground: true });
}
await browser.close();
console.log("assets ok");
