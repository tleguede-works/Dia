// Génère la voix off des scènes avec edge-tts (voix française Denise).
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = process.env.DEMO_VIDEO_DIR ?? path.join(os.tmpdir(), "dia-video");
const AUDIO = path.join(ROOT, "audio");
mkdirSync(AUDIO, { recursive: true });

const VOICE = process.env.DEMO_VOICE ?? "fr-FR-DeniseNeural";
const PYTHON = process.env.PYTHON ?? (process.platform === "win32" ? "python" : "python3");
const narration = JSON.parse(readFileSync("scripts/demo-video/narration.json", "utf8"));

for (const line of narration) {
  const out = path.join(AUDIO, `${line.id}.mp3`);
  const result = spawnSync(
    PYTHON,
    ["-m", "edge_tts", "--voice", VOICE, "--text", line.text, "--write-media", out],
    { stdio: "inherit" },
  );
  if (result.status !== 0) {
    throw new Error(`edge-tts a échoué pour ${line.id} (python -m pip install edge-tts)`);
  }
  console.log("audio ok", line.id, out);
}
