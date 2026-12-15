// Assemble la vidéo de présentation DIA : cartons, scènes, voix off et fondus.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = process.env.DEMO_VIDEO_DIR ?? path.join(os.tmpdir(), "dia-video");
const OUT = process.env.DEMO_VIDEO_OUT ?? "video-presentation-dia.mp4";
const SCENES_DIR = path.join(ROOT, "scenes");
mkdirSync(SCENES_DIR, { recursive: true });

// [id, durée visuelle, durée audio, numéro de bandeau]
const scenes = [
  { id: "intro", kind: "card", image: "title.png", audio: "01-intro.mp3", dur: 6.0, fade: true },
  { id: "02-site", audio: "02-site.mp3", dur: 12.8, lower: "01" },
  { id: "03-recherche", audio: "03-recherche.mp3", dur: 16.5, lower: "02" },
  { id: "04-fiche", audio: "04-fiche.mp3", dur: 13.8, lower: "03" },
  { id: "05-visite", audio: "05-visite.mp3", dur: 16.2, lower: "04" },
  { id: "06-connexion", audio: "06-connexion.mp3", dur: 17.2, lower: "05" },
  { id: "07-biens", audio: "07-biens.mp3", dur: 17.2, lower: "06" },
  { id: "08-demandes", audio: "08-demandes.mp3", dur: 14.9, lower: "07" },
  { id: "09-contacts", audio: "09-contacts.mp3", dur: 10.8, lower: "08" },
  { id: "10-catalogue", audio: "10-catalogue.mp3", dur: 16.5, lower: "09" },
  { id: "outro", kind: "card", image: "outro.png", audio: "11-outro.mp3", dur: 12.0, fade: true },
];
const XFADE = 0.45;
// Début de l'enregistrement Playwright : on retire le chargement initial de la page.
const RAW_START = 0.8;

function ff(args) {
  execFileSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
}

const clips = [];
for (const s of scenes) {
  const out = path.join(SCENES_DIR, `${s.id}.mp4`);
  const audio = path.join(ROOT, "audio", s.audio);
  if (!existsSync(audio)) throw new Error(`Audio manquant : ${audio}`);
  if (s.kind === "card") {
    const image = path.join(ROOT, "assets", s.image);
    const fadeOut = (s.dur - 0.7).toFixed(2);
    ff([
      "-loop",
      "1",
      "-framerate",
      "30",
      "-t",
      String(s.dur),
      "-i",
      image,
      "-i",
      audio,
      "-filter_complex",
      `[0:v]scale=1920:1080,setsar=1,fps=30,fade=in:st=0:d=0.7,fade=out:st=${fadeOut}:d=0.7[v];` +
        `[1:a]adelay=450|450,apad,atrim=0:${s.dur},asetpts=PTS-STARTPTS[a]`,
      "-map",
      "[v]",
      "-map",
      "[a]",
      "-t",
      String(s.dur),
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-ar",
      "48000",
      "-ac",
      "2",
      out,
    ]);
    clips.push({ id: s.id, dur: s.dur });
    continue;
  }
  const raw = path.join(ROOT, "raw", `${s.id}.webm`);
  const lower = path.join(ROOT, "assets", `lower-${s.lower}.png`);
  if (!existsSync(raw)) throw new Error(`Scène manquante : ${raw}`);
  const total = s.dur;
  const fadeOut = Math.max(0.4, total - 3.1).toFixed(2);
  ff([
    "-i",
    raw,
    "-loop",
    "1",
    "-framerate",
    "30",
    "-i",
    lower,
    "-i",
    audio,
    "-filter_complex",
    `[0:v]trim=${RAW_START}:${total + RAW_START},setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos,setsar=1,fps=30,tpad=stop_mode=clone:stop_duration=3,trim=0:${total}[base];` +
      `[1:v]format=rgba,fade=in:st=0.35:d=0.35:alpha=1,fade=out:st=${fadeOut}:d=0.5:alpha=1[l];` +
      `[base][l]overlay=0:0:enable='between(t,0,4.2)'[v];` +
      `[2:a]adelay=400|400,apad,atrim=0:${total},asetpts=PTS-STARTPTS[a]`,
    "-map",
    "[v]",
    "-map",
    "[a]",
    "-t",
    String(total),
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "18",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-ar",
    "48000",
    "-ac",
    "2",
    out,
  ]);
  clips.push({ id: s.id, dur: s.dur });
}

// Chaîne de fondus enchaînés (vidéo xfade, audio acrossfade).
const args = [];
for (const c of clips) args.push("-i", path.join(SCENES_DIR, `${c.id}.mp4`));
const parts = [];
let vLabel = "[0:v]";
let aLabel = "[0:a]";
let offset = clips[0].dur - XFADE;
for (let i = 1; i < clips.length; i++) {
  const prevV = vLabel.startsWith("[v") ? vLabel : `[v${i - 1}]`;
  const prevA = aLabel.startsWith("[a") ? aLabel : `[a${i - 1}]`;
  const nextV = i === clips.length - 1 ? "[vout]" : `[v${i}]`;
  const nextA = i === clips.length - 1 ? "[aout]" : `[a${i}]`;
  parts.push(
    `${vLabel}${aLabel}[${i}:v][${i}:a]xfade=transition=fade:duration=${XFADE}:offset=${offset.toFixed(3)}${nextV};`,
  );
  // remplace la ligne xfade par deux filtres distincts
  parts.pop();
  parts.push(
    `${vLabel}[${i}:v]xfade=transition=fade:duration=${XFADE}:offset=${offset.toFixed(3)}${nextV};`,
  );
  parts.push(`${aLabel}[${i}:a]acrossfade=d=${XFADE}:c1=tri:c2=tri${nextA};`);
  vLabel = nextV;
  aLabel = nextA;
  offset += clips[i].dur - XFADE;
}
parts.push("[aout]loudnorm=I=-16:TP=-1.5:LRA=11[anorm];");
ff([
  ...args,
  "-filter_complex",
  parts.join(""),
  "-map",
  "[vout]",
  "-map",
  "[anorm]",
  "-c:v",
  "libx264",
  "-preset",
  "fast",
  "-crf",
  "19",
  "-pix_fmt",
  "yuv420p",
  "-r",
  "30",
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-ar",
  "48000",
  "-movflags",
  "+faststart",
  OUT,
]);
console.log(`Vidéo écrite : ${OUT}`);
