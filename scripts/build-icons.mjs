// Génère src/components/dia/icon-paths.ts depuis design/icons/*.svg (une icône par ligne).
// `--check` échoue si le fichier généré diffère : un SVG modifié sans régénération est détecté.
import { format, resolveConfig } from "prettier";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = new URL("../design/icons/", import.meta.url);
const OUT = new URL("../src/components/dia/icon-paths.ts", import.meta.url);

const names = readdirSync(SRC)
  .filter((f) => f.endsWith(".svg"))
  .map((f) => f.slice(0, -4))
  .sort();

const lines = names.map((name) => {
  const svg = readFileSync(new URL(`${name}.svg`, SRC), "utf8");
  const inner = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .trim();
  // Même forme que la sortie de Prettier : clé nue si possible, guillemets simples (le SVG porte des ").
  const key = /^[a-z]+$/.test(name) ? name : JSON.stringify(name);
  return `  ${key}: '${inner}',`;
});

const raw = `// Fichier généré par scripts/build-icons.mjs depuis design/icons/ : ne pas modifier à la main.
export const ICON_PATHS = {
${lines.join("\n")}
} as const;

export type IconName = keyof typeof ICON_PATHS;
`;

// La sortie passe par Prettier : elle est identique à celle de `npm run format`. `fileURLToPath`
// et non `URL.pathname` : sous Windows, « /C:/… » ne trouve pas .prettierrc.json.
const content = await format(raw, {
  ...(await resolveConfig(fileURLToPath(OUT))),
  parser: "typescript",
});

if (process.argv.includes("--check")) {
  // Une extraction Git sous Windows peut convertir les fins de ligne en CRLF : seul le contenu compte.
  const current = readFileSync(OUT, "utf8").replace(/\r\n/g, "\n");
  if (current !== content) {
    console.error("icon-paths.ts est périmé : lancez `node scripts/build-icons.mjs`.");
    process.exit(1);
  }
} else {
  writeFileSync(OUT, content);
}
