#!/usr/bin/env node
// Importe une session OpenCode exportée en JSON dans le serveur OpenCode local.
// Usage : node scripts/upload-session.mjs [fichier.json] [--fresh-id] [--dry-run]
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const forceFresh = args.includes("--fresh-id");
const file = args.find((arg) => !arg.startsWith("--")) ?? "docs/sessions/session-2026-12-12.json";

const raw = JSON.parse(await readFile(file, "utf8"));
const data = raw.data ?? raw;
if (!data.info || !Array.isArray(data.messages)) {
  console.error("Fichier invalide : il faut { info, messages } ou { data: { info, messages } }.");
  process.exit(1);
}

const freshId = () => `ses_${randomBytes(13).toString("hex")}`;
const freshMessageId = () => `msg_${randomBytes(13).toString("hex")}`;

/** Réécrit les identifiants de messages pour restaurer un export dans la même instance. */
function withFreshMessages(messages) {
  return messages.map((message) => ({ ...message, id: freshMessageId() }));
}

function serverUrl() {
  if (process.env.OPENCODE_SERVER_URL) return process.env.OPENCODE_SERVER_URL.replace(/\/$/, "");
  const info = JSON.parse(
    execFileSync("opencode", ["api", "get", "/api/info"], { encoding: "utf8" }),
  );
  const url = info.urls?.[0];
  if (!url) throw new Error("Serveur OpenCode introuvable (opencode api get /api/info).");
  return url;
}

function authHeader() {
  const password =
    process.env.OPENCODE_SERVER_PASSWORD ??
    JSON.parse(readFileSync(join(homedir(), ".config/opencode/service.json"), "utf8")).password;
  return `Basic ${Buffer.from(`opencode:${password}`).toString("base64")}`;
}

async function importSession(info, messages) {
  const response = await fetch(`${serverUrl()}/api/experimental/session/import`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: authHeader() },
    body: JSON.stringify({ info, messages }),
  });
  const body = await response.json().catch(() => null);
  return { response, body };
}

const baseInfo = { ...data.info };
// La session importée devient la plus récente, pour que `opencode c` la reprenne.
baseInfo.time = { ...baseInfo.time, updated: Date.now(), viewed: Date.now() };
let messages = data.messages;
if (forceFresh) {
  baseInfo.id = freshId();
  baseInfo.title = `${baseInfo.title} (import)`;
  messages = withFreshMessages(messages);
}

console.log(`Session : ${baseInfo.title}`);
console.log(`Fichier : ${file}`);
console.log(`Messages : ${data.messages.length}`);
if (dryRun) {
  console.log("Mode dry-run : rien n'est envoyé. Identifiant d'import :", baseInfo.id);
  process.exit(0);
}

let { response, body } = await importSession(baseInfo, messages);
if (response.status === 409 && !forceFresh) {
  console.log("Session déjà présente : import sous de nouveaux identifiants.");
  baseInfo.id = freshId();
  baseInfo.title = `${baseInfo.title} (import)`;
  messages = withFreshMessages(messages);
  ({ response, body } = await importSession(baseInfo, messages));
}

if (!response.ok) {
  console.error(`Échec ${response.status} :`, body ?? response.statusText);
  process.exit(1);
}
console.log(`Session importée : ${body?.data?.id ?? baseInfo.id}`);
