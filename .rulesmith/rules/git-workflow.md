# Git workflow

## Commands
- État : `git status`
- Historique : `git log --oneline`
- Poussée : `git push -u origin <branche>` (quatre essais au plus sur erreur réseau, délai croissant)

## Definition of Done
1. Le hook de pré-commit laisse passer le commit.
2. Le message commence par l'ID de la tâche (`T-41: liste des biens en cartes`) ; un commit qui ne touche que le jeu de règles commence par `docs(rules):`.
3. Le commit est petit et cohérent : une tâche ou un lot.
4. La branche de travail est poussée.

## When Blocked
- Le hook bloque le commit (code 4) : lance la revue de l'agent relecteur sur le diff indexé, comme décrit dans le bloc « Project rules » de `AGENTS.md`.
- Une poussée est refusée parce que la branche distante a des commits que tu n'as pas : récupère la branche par son nom, fusionne, repousse ; ne force jamais.
- Jamais : `--no-verify`, `git push --force`, réécrire l'historique d'une branche partagée, commiter `.env.local` ou un secret.

## Branches
- Le travail se fait sur la branche désignée pour la session ; ne pousse sur aucune autre sans permission.
- Une pull request ne s'ouvre que sur demande du propriétaire.

## Commit Messages
- Première ligne : ID de tâche, deux-points, description à l'impératif ou au présent, en français, 72 caractères au plus.
- Le corps dit pourquoi, pas quoi, quand ce n'est pas évident ; un gate déclaré `absent` s'écrit dans le corps.
- Un commit ne mélange pas un refactor, une fonctionnalité et un correctif de dépendance.

## What Never Enters Git
- `.env.local` et tout fichier de secret (voir `security.md §Secrets and Environment`).
- `node_modules/`, `.next/`, `test-results/`, `playwright-report/`, `*.tsbuildinfo`.
- Les types générés (`src/lib/supabase/types.ts`) s'y trouvent : ils sont commités avec la migration qui les change.
