#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

RULESMITH_VERSION="0.1.2-dev.7"

# Le token n'est jamais écrit dans un fichier ni passé en argument : il reste
# dans l'environnement de la commande npm. Le .npmrc du dépôt ne contient que
# la référence ${GITHUB_TOKEN}.
resolve_npm_token() {
  if [ -n "${NPM_TOKEN:-}" ]; then
    printf '%s' "$NPM_TOKEN"
    return 0
  fi
  if [ -n "${GITHUB_TOKEN:-}" ]; then
    printf '%s' "$GITHUB_TOKEN"
    return 0
  fi
  if command -v gh >/dev/null 2>&1; then
    gh auth token 2>/dev/null || true
  fi
}

if ! command -v rulesmith >/dev/null 2>&1; then
  token="$(resolve_npm_token)"
  if [ -n "$token" ]; then
    if ! GITHUB_TOKEN="$token" npm install --global \
      --userconfig="$PWD/.npmrc" \
      "@tleguede-works/rulesmith@${RULESMITH_VERSION}"; then
      echo "Rule Smith : installation impossible. Vérifie l'accès au paquet GitHub Packages." >&2
    fi
  else
    echo "Rule Smith non installé : aucun token GitHub Packages." >&2
    echo "Lance 'gh auth login' ou crée un secret Codespaces NPM_TOKEN (read:packages)." >&2
  fi
fi

if command -v rulesmith >/dev/null 2>&1; then
  mkdir -p .rulesmith/local
  command -v rulesmith > .rulesmith/local/cli
  rulesmith hook install
  # doctor vérifie l'agent du tool configuré (claude-code) ; l'agent OpenCode
  # utilisé ici vit dans .opencode/agents/. Ce contrôle reste donc rouge.
  if ! rulesmith doctor; then
    echo "rulesmith doctor : l'agent Claude Code n'est pas installé ; l'agent OpenCode est dans .opencode/agents/." >&2
  fi
fi

if [ ! -f .env.local ]; then
  cp .env.example .env.local
fi

node scripts/dev-env.mjs
