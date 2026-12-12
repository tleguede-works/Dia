// Configuration locale temporaire : le port 3000 est occupé par un autre processus de la machine.
// Ce fichier n'est pas versionné ; la configuration de référence reste playwright.config.ts.
import { defineConfig } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  reporter: "list",
  use: {
    baseURL: `http://app.localhost:${PORT}`,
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
    env: {
      DIA_DATA_SOURCE: "mock",
      PORT: String(PORT),
      NEXT_PUBLIC_APP_HOST: `app.localhost:${PORT}`,
    },
  },
});
