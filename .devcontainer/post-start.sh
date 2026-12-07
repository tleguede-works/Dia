#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Après un redémarrage du Codespace, le démon Docker-in-Docker peut mettre
# quelques secondes à être prêt.
for _ in $(seq 1 30); do
  if docker info >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

if ! docker info >/dev/null 2>&1; then
  echo "Docker n'est pas prêt ; Supabase local non démarré." >&2
  exit 0
fi

if command -v supabase >/dev/null 2>&1; then
  SUPABASE=(supabase)
elif [ -x node_modules/.bin/supabase ]; then
  SUPABASE=(node_modules/.bin/supabase)
else
  SUPABASE=(npx --no-install supabase)
fi

if ! "${SUPABASE[@]}" start; then
  echo "Supabase local n'a pas démarré ; lance 'supabase start' pour voir l'erreur." >&2
  exit 0
fi

node scripts/dev-env.mjs
