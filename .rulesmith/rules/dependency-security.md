# Dependency security

## Commands
- Vulnérabilités de production : `npm audit --omit=dev --audit-level=high`
- Dépendances inutilisées ou manquantes : `npx depcheck`
- Ajout d'un paquet : `npm install <paquet>` ; jamais d'édition manuelle de `package.json` pour une dépendance

## Definition of Done
1. `npm audit --omit=dev --audit-level=high` ne signale rien.
2. Tout paquet hors de la liste de `docs/architecture.md`, section 12, a sa ligne dans `docs/decisions-agent.md` (date, paquet, raison).
3. `package-lock.json` est commité avec `package.json`, et les majeures fixées en section 12 sont respectées.
4. `npm run lint` sort avec le code 0.

## When Blocked
- Un correctif de vulnérabilité demande une version majeure : fais-le dans un commit dédié ; s'il est impossible aujourd'hui, consigne dans `docs/decisions-agent.md` le paquet, la raison et une date d'expiration.
- Un paquet de la liste est incompatible avec une autre majeure (ex. TypeScript 7 avec `eslint-config-next`) : garde la plage de la section 12 et signale-le ; ne passe pas à une majeure non vérifiée.
- Jamais : supprimer `package-lock.json` pour résoudre un conflit, installer `latest`, ajouter un paquet « pour le confort ».

## Versions
- `next ^16`, `react` et `react-dom ^19`, `@mui/material` et `@mui/material-nextjs ^9`, `@emotion/* ^11`, `@supabase/supabase-js ^2`, `@supabase/ssr ~0.12` (mineure fixée), `zod ^4`, `react-hook-form ^7`, `@hookform/resolvers ^7`, `typescript ~5.9` (7.x non compatible avec `eslint-config-next`), `eslint ^9`, `vitest ^5`. [imposed: docs/architecture.md, section 12]
- Une dépendance s'installe à la version du produit qui en a besoin, pas avant : les paquets de v1 (`fedapay`, `leaflet`), de v2 (`web-push`, `@vercel/sdk`) et `@sentry/nextjs` (sortie du MVP) ne s'installent pas au MVP.
- Outils ajoutés hors liste et notés dans `docs/decisions-agent.md` : `jscpd` (gate de duplication) et `@vitest/coverage-v8` (gate de couverture).

## Banned
| Interdit | À la place | Appliqué par |
|---|---|---|
| Prisma | migrations Supabase et fonctions SQL (Prisma se connecte avec un rôle qui contourne RLS) | gate `no-banned-packages` |
| `sharp` | réduction des photos dans le navigateur (ADR-11) | gate `no-banned-packages` |
| Tailwind ou toute autre bibliothèque de style | thème MUI depuis `design/tokens.json` | gate `no-banned-packages` |
| un pack d'icônes (MUI icons, lucide, react-icons) | SVG de `design/icons/` | gates `no-mui-icons`, `no-icon-pack-lucide` |
| Axios | `fetch` et le client Supabase | gate `no-banned-packages` |
| NextAuth | Supabase Auth | gate `no-banned-packages` |
| RTK Query (MVP) | fonctions `data/` des modules | gate `no-rtk-query` |

## Gates
```yaml
gates:
  - id: no-banned-packages
    rule: dependency-security.md §Banned
    on: "package.json"
    forbid: '"(prisma|@prisma/client|sharp|tailwindcss|@tailwindcss/[a-z-]+|axios|next-auth|lucide-react|react-icons|@mui/icons-material|styled-components)"'
```
