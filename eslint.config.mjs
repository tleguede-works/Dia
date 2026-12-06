import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { boundaries },
    settings: {
      "boundaries/elements": [
        { type: "module", pattern: "src/modules/*", capture: ["name"] },
        { type: "server-admin", pattern: "src/server/admin" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "allow",
          policies: [
            {
              // Un module n'importe d'un autre module que son index.ts (ADR-13).
              from: { element: { type: "module" } },
              disallow: {
                to: {
                  element: {
                    type: "module",
                    captured: { name: "!{{from.element.captured.name}}" },
                    fileInternalPath: "!index.ts",
                  },
                },
              },
              message: "Un module n'importe que l'index.ts d'un autre module (ADR-13).",
            },
            {
              // Les écrans (app) n'atteignent pas la clé secrète.
              from: { element: { type: "module" } },
              disallow: { to: { element: { type: "server-admin" } } },
              message:
                "Seul src/server/admin importe le client à clé secrète ; les modules passent par ses fonctions exportées via une action serveur.",
            },
          ],
        },
      ],
    },
  },
  {
    // Un module n'importe que l'index.ts d'un autre module.
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*/*", "@/modules/*/**/*"],
              message: "Importe uniquement @/modules/<module> (index.ts) d'un autre module.",
            },
            {
              group: ["@/lib/supabase/browser", "@/lib/supabase/server", "@supabase/*"],
              message:
                "Un écran n'importe aucun client Supabase : passe par les fonctions data/ du module.",
            },
          ],
        },
      ],
    },
  },
  {
    // Exceptions : couche données des modules, serveur, clients Supabase.
    files: [
      "src/modules/**",
      "src/server/**",
      "src/lib/supabase/**",
      "src/proxy.ts",
      "src/app/api/**",
      "scripts/**",
    ],
    rules: { "no-restricted-imports": ["off"] },
  },
  {
    // Interdit de lire SUPABASE_SECRET_KEY hors src/server/admin.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/server/admin/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "MemberExpression[property.name='SUPABASE_SECRET_KEY']",
          message: "SUPABASE_SECRET_KEY se lit seulement dans src/server/admin.",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "design/**", "supabase/**"]),
]);
