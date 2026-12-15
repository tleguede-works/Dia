# Vidéo de présentation DIA

Pipeline reproductible pour générer la vidéo de démonstration (site public et back-office,
source `mock`, serveur de production local sur le port 3000) :

```bash
# 1. Voix off (Python + edge-tts)
node scripts/demo-video/make-audio.mjs
# 2. Cartons, bandeaux et titres (Chrome + Playwright)
node scripts/demo-video/make-assets.mjs
# 3. Scènes filmées (Playwright, curseur et bandeaux)
PLAYWRIGHT_CHROMIUM_PATH=/usr/bin/google-chrome node scripts/demo-video/record.mjs
# 4. Assemblage avec la voix off (ffmpeg)
node scripts/demo-video/compose.mjs
```

- Les textes de la voix off sont dans `narration.json` (voix `fr-FR-DeniseNeural` via `edge-tts`).
- `DEMO_ONLY=10-catalogue` rejoue une seule scène ; `compose.mjs` retire 0,8 s de chargement initial.
- Les fichiers intermédiaires vivent dans `/tmp/dia-video` (ou `%TEMP%\\dia-video` sous Windows ; surchargeable par `DEMO_VIDEO_DIR`).
- `PLAYWRIGHT_CHROMIUM_PATH` est optionnel : sans lui, Chrome système (`/usr/bin/google-chrome` ou `C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe`) ou le Chromium de Playwright est utilisé.
- La vidéo finale est écrite dans `video-presentation-dia.mp4` (ignorée par Git, trop lourde pour la revue).
