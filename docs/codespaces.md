# Travailler dans GitHub Codespaces

Ce document décrit l'environnement Codespaces du dépôt. Il est hors des documents 1 à 4
(`referentiel.md`, `architecture.md`, `plan.md`, `prd.md`) et peut être mis à jour.

## Créer le Codespace

1. Sur GitHub, ouvrir le dépôt, puis **Code → Codespaces → Create codespace on …**.
2. Choisir une machine **4 cœurs / 16 Go** (le Dev Container la demande) : Docker-in-Docker,
   le stack Supabase, Next.js et Chromium consomment de la mémoire.
3. Le premier démarrage construit l'image, installe les dépendances, Chromium et Rule Smith,
   puis démarre Supabase. Compter plusieurs minutes ; les prebuilds réduisent ce temps.

Le Dev Container se trouve dans `.devcontainer/`. Il s'applique automatiquement à tout
nouveau Codespace et après un **Rebuild Container**.

## Ouvrir l'application

Le mode recommandé est **VS Code Desktop** avec la redirection de ports de Codespaces :

| URL | Usage |
|---|---|
| `http://app.localhost:3000` | back-office, connexion, `/composants` |
| `http://demo-habitat.localhost:3000` | site public de l'agence Demo Habitat |
| `http://demo-foncier.localhost:3000` | site public de l'agence Demo Foncier |

VS Code Desktop redirige le port 3000 vers `localhost:3000` ; `*.localhost` résout vers
`127.0.0.1`. Sans VS Code Desktop, on peut ouvrir un tunnel local :

```bash
gh codespace ports forward 3000:3000
```

Puis ouvrir les mêmes URL `*.localhost:3000` sur la machine locale.

Le navigateur de Codespaces (URL `https://<codespace>-3000.app.github.dev`) ne permet pas
de simuler plusieurs hôtes : `src/proxy.ts` y voit un hôte d'agence inconnu. Pour le
back-office dans le navigateur, il faudrait une évolution du proxy ; ce n'est pas fait ici.

## Première utilisation

```bash
opencode auth login        # une fois par nouveau Codespace
rulesmith doctor           # CLI, hooks et agent de revue
supabase status            # API, base, Studio et Mailpit
npm run dev
```

L'authentification OpenCode n'est pas persistée entre deux Codespaces : elle contient des
identifiants, et le choix est de ne rien conserver de sensible.

## Services et ports

| Port | Service | URL |
|---|---|---|
| 3000 | Next.js | `http://app.localhost:3000` |
| 54321 | API Supabase | `http://127.0.0.1:54321` |
| 54322 | Postgres | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` |
| 54323 | Supabase Studio | `http://127.0.0.1:54323` |
| 54324 | Mailpit (e-mails locaux) | `http://127.0.0.1:54324` |

`supabase start` est lancé à la création et à chaque redémarrage du Codespace. Il applique
les migrations et le seed sur une base neuve ; il ne remet jamais à zéro une base existante.
Pour repartir de zéro :

```bash
supabase db reset
```

## Commandes utiles

```bash
npm run dev
npm run lint && npx tsc --noEmit
npm test
npm run test:coverage
npm run duplication
npm run build
npx playwright test --trace off
supabase db reset
supabase test db
```

Les tâches VS Code reprennent ces commandes (`dev`, `db:start`, `db:reset`, `db:test`,
`test:e2e`, `checks`).

## Rule Smith et GitHub Packages

Le paquet `@tleguede-works/rulesmith` est privé. Le Dev Container installe la version
`latest` (actuellement la 0.2.0), puis installe les hooks Git :

```bash
rulesmith hook install
rulesmith doctor
```

Le token est cherché dans cet ordre :

1. secret Codespaces `NPM_TOKEN` (PAT classique avec `read:packages`) ;
2. `GITHUB_TOKEN` fourni par Codespaces ;
3. `gh auth token`.

Il n'est jamais écrit dans le dépôt, ni dans `~/.npmrc`, ni dans un argument de commande.
Le `.npmrc` du projet contient seulement la référence `${GITHUB_TOKEN}`. `npm install -g`
ignore le `.npmrc` du projet : l'installation utilise donc `--userconfig="$PWD/.npmrc"`.

`.rulesmith/config.yaml` cible OpenCode (`tool: opencode`) : `doctor` vérifie l'agent, la
commande, le plugin et le câblage OpenCode. La 0.2.0 inclut le bloc d'exceptions dans le
lock d'approbation ; un lock créé par une version antérieure est donc `changed` et demande
une ré-approbation unique :

```bash
rulesmith approve --by "<nom>"
```

Si l'installation échoue, vérifier que le token a accès au paquet (permission
`read:packages`, accès au dépôt privé si nécessaire), puis relancer :

```bash
GITHUB_TOKEN="$(gh auth token)" \
  npm install --global --userconfig="$PWD/.npmrc" \
  @tleguede-works/rulesmith@latest
rulesmith hook install
```

## OpenCode

`opencode` est installé par une Dev Container Feature, version `2.4.5`. Le dépôt contient
`opencode.json` et `.opencode/` générés par `rulesmith sync --tool opencode` :

- `.opencode/agents/rules-reviewer.md` : l'agent relecteur ;
- `.opencode/commands/rules-review.md` : la commande `/rules-review` ;
- `.opencode/plugins/rulesmith-guard.js` : le garde qui bloque un commit non conforme.

Après une modification du jeu de règles, régénérer ces fichiers avec
`rulesmith sync --tool opencode`, puis les commiter.

## Ce qui est installé

| Élément | Version / source |
|---|---|
| Node.js | 22 (image `javascript-node:1-22-bookworm`) |
| Docker + Compose | Docker-in-Docker |
| Supabase CLI | 3.5.0 |
| OpenCode | 2.4.5 |
| GitHub CLI | feature `github-cli` |
| Playwright Chromium | version de `@playwright/test` du projet |
| Rule Smith | `latest` (0.2.0), paquet GitHub Packages |
| Dépendances npm | `npm ci` depuis `package-lock.json` |

## Dépannage

- **`supabase start` échoue** : vérifier `docker info`, puis relancer `supabase start` pour
  lire l'erreur. Le premier démarrage télécharge les images Supabase.
- **`opencode` absent** : le Codespace n'a pas été reconstruit après l'ajout du Dev
  Container ; lancer **Codespaces: Rebuild Container**.
- **Rule Smith absent** : aucun token Packages. Lancer `gh auth login` ou créer le secret
  `NPM_TOKEN`, puis relancer `bash .devcontainer/post-create.sh`.
- **`app.localhost` ne répond pas** : vérifier que le port 3000 est redirigé et que
  `NEXT_PUBLIC_APP_HOST` vaut `app.localhost:3000` dans `.env.local`.
- **Le port 3000 est occupé** : un ancien `next dev` tourne ; l'arrêter avant de relancer.

## Prebuilds

Pour accélérer la création, activer une configuration de prebuild Codespaces sur la branche
principale (Settings → Codespaces → Prebuild configurations). Le prebuild met en cache
l'image, `npm ci` et Chromium. Supabase reste démarré au `postStart`, car ses volumes
Docker ne sont pas garantis dans un prebuild.
