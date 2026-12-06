// Génère ou vérifie src/lib/supabase/types.ts (ADR-21).
//   node scripts/types.mjs generate   écrit le fichier
//   node scripts/types.mjs check      échoue si le fichier n'est plus à jour (CI)
// Source : la base locale (`supabase start`), DIA_TYPES_PROJECT_ID (projet Supabase hébergé, CLI connectée)
// ou DIA_TYPES_DB_URL (une base déjà migrée).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";

const TARGET = "src/lib/supabase/types.ts";
const HEADER =
  "// Généré par `supabase gen types typescript --local` (T-25) ; ne pas modifier à la main.\n";
const SCHEMAS = "public,public_api";

const mode = process.argv[2];
if (mode !== "generate" && mode !== "check") {
  console.error("Usage : node scripts/types.mjs generate|check");
  process.exit(2);
}

const source = process.env.DIA_TYPES_PROJECT_ID
  ? [`--remote=${process.env.DIA_TYPES_PROJECT_ID}`]
  : process.env.DIA_TYPES_DB_URL
    ? ["--db-url", process.env.DIA_TYPES_DB_URL]
    : ["--local"];
const raw = execFileSync(
  "npx",
  ["supabase", "gen", "types", "typescript", ...source, "--schema", SCHEMAS],
  {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "inherit"],
  },
);
const options = (await resolveConfig(TARGET)) ?? {};
const next = HEADER + (await format(raw, { ...options, filepath: TARGET }));

if (mode === "generate") {
  writeFileSync(TARGET, next);
  console.error(`${TARGET} écrit.`);
} else if (readFileSync(TARGET, "utf8") !== next) {
  console.error(
    `${TARGET} n'est plus à jour : lancez « npm run types:generate » et commitez le résultat.`,
  );
  process.exit(1);
} else {
  console.error(`${TARGET} est à jour.`);
}
