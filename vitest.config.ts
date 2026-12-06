import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@design": path.resolve(__dirname, "design"),
      "@": path.resolve(__dirname, "src"),
    },
  },
  test: { environment: "node", include: ["src/**/*.test.{ts,tsx}"], passWithNoTests: true },
});
