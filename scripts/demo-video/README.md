# Vidéo de présentation DIA

Pipeline reproductible pour générer la vidéo de démonstration (site public et back-office,
source `mock`, serveur de production local sur le port 3000) :

```bash
# 1. Cartons, bandeaux et titres (Chrome + Playwright)
node scripts/demo-video/make-assets.mjs
# 2. Scènes filmées (Playwright, curseur et bandeaux)
PLAYWRIGHT_CHROMIUM_PATH=/usr/bin/google-chrome node scripts/demo-video/record.mjs
# 3. Assemblage avec la voix off (ffmpeg)
node scripts/demo-video/compose.mjs
```

- Les textes de la voix off sont dans `narration.json` (voix `fr-FR-DeniseNeural` via `edge-tts`).
- `DEMO_ONLY=10-catalogue` rejoue une seule scène ; `compose.mjs` retire 0,8 s de chargement initial.
- Les fichiers intermédiaires vivent dans `/tmp/dia-video`.
- La vidéo finale est écrite dans `video-presentation-dia.mp4` (ignorée par Git, trop lourde pour la revue).
