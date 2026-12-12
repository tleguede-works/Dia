import { defineConfig } from "@playwright/test";

const PORT = 3000;

// Parcours de bout en bout (testing.md §E2E Scope) : l'application tourne sur app.localhost:3000
// et <agence>.localhost:3000, avec DIA_DATA_SOURCE fixé. Lancer avec `--trace off` (testing.md).
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  // Le serveur de développement compile chaque page à la première visite : peu de travailleurs gardent les délais stables.
  workers: 4,
  reporter: "list",
  use: {
    baseURL: `http://app.localhost:${PORT}`,
    // Navigateur déjà installé hors du cache de Playwright (ex. conteneur cloud) : le chemin vient de l'environnement.
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH },
  },
  projects: [
    { name: "mobile-360", use: { viewport: { width: 360, height: 740 } } },
    { name: "bureau-1280", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: "npm run dev",
    port: PORT,
    reuseExistingServer: true,
    timeout: 120_000,
    env: { DIA_DATA_SOURCE: "mock" },
  },
});
