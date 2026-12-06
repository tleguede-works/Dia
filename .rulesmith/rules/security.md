# Security

## Commands
- Lint : `npm run lint`
- Tests : `npm test`
- Isolation entre agences (dès E4, Docker requis) : `supabase test db`
- Vulnérabilités : `npm audit --omit=dev --audit-level=high`

## Definition of Done
1. Aucun secret, clé ou jeton n'est dans le dépôt ni dans le code qui atteint le navigateur ; seules les variables `NEXT_PUBLIC_*` y arrivent.
2. Toute entrée qui franchit une frontière de confiance est validée à cette frontière par un schéma zod, côté serveur.
3. Aucune valeur sensible (mot de passe, jeton, numéro complet, adresse exacte) n'est journalisée.
4. Toute table de `public` a RLS et au moins une politique ; un membre de l'agence A lit 0 ligne de l'agence B ; `anon` n'a aucun `GRANT` sur une table (`supabase test db`, dès E4).
5. `npm run lint` et `npm test` sortent avec le code 0.

## When Blocked
- Du code côté navigateur semble avoir besoin d'un secret serveur : arrête-toi. C'est le signe d'une frontière manquante, pas d'un problème de nom : ne renomme pas la variable en `NEXT_PUBLIC_*`.
- Un doute sur ce qu'un rôle peut lire ou écrire : consulte `docs/referentiel.md` section G ; si elle ne tranche pas, demande ; ne devine pas une frontière de permission.
- Jamais : donner un `GRANT` à `anon` sur une table, contourner RLS avec la clé secrète pour lire, mettre un `agency_id` ou une permission dans le jeton, désactiver un contrôle de sécurité pour livrer plus vite.

## Tenant Isolation
- L'isolation entre agences repose sur les fonctions SQL `private.is_member(agency_id)`, `private.has_perm(agency_id, perm)` et `private.my_member_id(agency_id)` dans les politiques RLS. Rien dans le jeton : un membre désactivé est refusé à sa requête suivante (ACC-04). [imposed: docs/architecture.md, ADR-05]
- Toute table métier porte `agency_id NOT NULL` et RLS activée ; une politique oubliée est un défaut bloquant.
- Masquer un bouton n'est pas un contrôle : la Server Action revérifie publication, archivage, changement de rôle, désactivation, anonymisation et remboursement ; un appel interdit renvoie E-02 (403).
- Refus par défaut : une action sans permission déclarée est fermée.

## Public Access
- L'anonyme n'accède qu'au schéma `public_api` (fonctions `SECURITY DEFINER`, `search_path = ''`), qui ne renvoie que les colonnes publiques de biens visibles d'une agence `active`. Aucune vue de `public` sans `security_invoker = true`. [imposed: docs/architecture.md, ADR-03]
- L'adresse exacte, les notes d'accès et le GPS exact vivent dans `property_private_location` ; cette table n'apparaît jamais dans `public_api`, ni dans le HTML, ni dans un JSON du site public (TRA-03). Un test Playwright vérifie que l'adresse de démonstration est absente du HTML de P-03.
- Les écritures publiques (`submit_inquiry`, `track`) ne sont exécutables que par le rôle serveur, appelées par des Server Actions après vérification Turnstile.
- Limites : 5 envois par numéro et 20 par IP et par heure ; les clés sont hachées SHA-256 avec `IP_HASH_SALT` ; aucune IP n'est stockée en clair.

## Secrets and Environment
- `.env.local` n'est jamais commité ; `.env.example` liste les variables sans valeur.
- `SUPABASE_SECRET_KEY` se lit seulement dans `src/server/admin/`. `JOBS_SECRET` protège `/api/jobs/*` (Bearer) ; les routes de jobs sont idempotentes.
- Les valeurs de démonstration (mots de passe, numéros) sont évidemment fausses et ne ressemblent à aucune vraie personne.

## Auth
- Membres : e-mail et mot de passe sur `app.<domaine-dia>` ; cookies de session sans attribut `Domain`. Invitation de 7 jours (jeton stocké haché, acceptation par une route serveur) ; réinitialisation de 1 heure.
- Les messages de connexion, d'invitation et de réinitialisation sont identiques que l'e-mail existe ou non (ACC-01, ACC-02).
- Le dernier gestionnaire actif d'une agence ne peut ni se désactiver ni être désactivé ; on ne se désactive pas soi-même.

## Personal Data
- Un contact enregistre le consentement avec sa date et sa source (`consent_at`, `consent_source`) (TRA-06). Les compteurs de vues, demandes et clics WhatsApp sont journaliers, sans cookie ni identifiant de session (ADR-22).
- L'anonymisation d'un contact met `phone_e164` à NULL et écrit un événement `anonymized` ; elle demande `contact.delete` et se revérifie côté serveur (BO-20).
- Le texte du consentement et les textes légaux sont provisoires et marqués `// À VALIDER : juriste`.

## Logging
- Ne journalise jamais un mot de passe, un jeton, un code de réinitialisation, un numéro complet ni une adresse exacte. Journaliser un code d'erreur normalisé est correct : garde le diagnostic, retire la charge utile.

## Response Hardening
- Une politique CSP et les en-têtes de sécurité se configurent dans `next.config.ts`, pas dans du code dispersé. Ne désactive jamais un en-tête de sécurité pour contourner un cas isolé.

## Gates
```yaml
gates:
  - id: no-exact-address-in-public
    rule: security.md §Public Access
    on: "src/{server/public,app/sites}/**/*.{ts,tsx}"
    forbid: 'property_private_location|access_notes|address_text'
  - id: no-secret-in-client-prefix
    rule: security.md §Secrets and Environment
    on: "src/**/*.{ts,tsx}"
    forbid: 'NEXT_PUBLIC_[A-Z_]*(SECRET|SERVICE_ROLE|PRIVATE)'
  - id: no-env-file
    rule: security.md §Secrets and Environment
    on: ".env.local"
    no-files: true
```
