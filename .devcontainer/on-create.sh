#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Dépendances du projet, puis le navigateur des parcours Playwright.
# Ces deux étapes ne dépendent d'aucun secret : elles peuvent être mises en cache
# par un prebuild Codespaces.
npm ci
npx playwright install --with-deps chromium
