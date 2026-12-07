import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const ENV_FILE = ".env.local";
const EXAMPLE_FILE = ".env.example";
const LOCAL_API = "http://127.0.0.1:54321";

const DEFAULTS = {
  NEXT_PUBLIC_ROOT_DOMAIN: "dia.localhost",
  NEXT_PUBLIC_APP_HOST: "app.localhost:3000",
  DIA_DATA_SOURCE: "mock",
  MAINTENANCE_MODE: "0",
};

function parseEnv(text) {
  const values = new Map();
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    values.set(match[1], match[2]);
  }
  return values;
}

function readStatus() {
  const candidates = [
    ["supabase", ["status", "-o", "env"]],
    ["npx", ["--no-install", "supabase", "status", "-o", "env"]],
  ];
  for (const [command, args] of candidates) {
    const result = spawnSync(command, args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 15_000,
    });
    if (result.status === 0 && result.stdout.trim()) {
      return parseEnv(result.stdout);
    }
    if (result.error?.code === "ENOENT") continue;
  }
  return new Map();
}

function readBase() {
  const file = existsSync(ENV_FILE) ? ENV_FILE : EXAMPLE_FILE;
  return readFileSync(file, "utf8");
}

function renderEnv(text, values) {
  const written = new Set();
  const lines = text.split(/\r?\n/).map((line) => {
    const match = line.match(/^([A-Z0-9_]+)=/);
    if (!match || !values.has(match[1])) return line;
    written.add(match[1]);
    return `${match[1]}=${values.get(match[1])}`;
  });
  const missing = [...values.keys()].filter((key) => !written.has(key));
  if (missing.length > 0) {
    if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
    for (const key of missing) lines.push(`${key}=${values.get(key)}`);
  }
  return `${lines.join("\n").replace(/\n+$/, "")}\n`;
}

const base = readBase();
const values = parseEnv(base);
const status = readStatus();
let changes = 0;

function setIfEmpty(key, value) {
  if (!value || values.get(key)) return;
  values.set(key, value);
  changes += 1;
}

const statusUrl = status.get("API_URL");
if (statusUrl) {
  const current = values.get("NEXT_PUBLIC_SUPABASE_URL") ?? "";
  const isLocal =
    !current || current.includes("127.0.0.1:54321") || current.includes("localhost:54321");
  if (isLocal && current !== statusUrl) {
    values.set("NEXT_PUBLIC_SUPABASE_URL", statusUrl);
    changes += 1;
  }
}

setIfEmpty("NEXT_PUBLIC_SUPABASE_URL", LOCAL_API);

const localUrl = values.get("NEXT_PUBLIC_SUPABASE_URL") ?? "";
const usesLocal =
  !localUrl || localUrl.includes("127.0.0.1:54321") || localUrl.includes("localhost:54321");

if (usesLocal) {
  setIfEmpty(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    status.get("PUBLISHABLE_KEY") ?? status.get("ANON_KEY"),
  );
  setIfEmpty("SUPABASE_SECRET_KEY", status.get("SECRET_KEY") ?? status.get("SERVICE_ROLE_KEY"));
}

for (const [key, value] of Object.entries(DEFAULTS)) {
  setIfEmpty(key, value);
}

writeFileSync(ENV_FILE, renderEnv(base, values), "utf8");
chmodSync(ENV_FILE, 0o600);

if (status.size === 0) {
  process.stderr.write(
    "Supabase local non démarré : .env.local garde ses valeurs ; relance 'supabase start'.\n",
  );
}
process.stdout.write(`.env.local : ${changes} valeur(s) locale(s) écrite(s).\n`);
