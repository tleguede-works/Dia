# Décisions de l'agent

Format : date · question · choix · raison.

- 2026-12-05 · Docker absent du conteneur de travail, donc `supabase start` et `supabase test db` impossibles ici · E1 se vérifie sans base locale ; les migrations (E4) seront écrites et validées par lecture et, si possible, sur un Postgres installé hors Docker · À lancer sur la machine de Thibaut avant la fin d'E4 : `supabase start && supabase db reset && supabase test db`.
- 2026-12-05 · `docs/architecture.md` (§7, §11, T-10) cite `supabase/config.toml` · la CLI Supabase ^3 génère `supabase/config.jsonc` · On garde `config.jsonc` (fichier de la CLI) ; SMTP et URL de redirection y sont configurés (SMTP commenté tant que le compte L-1 n'existe pas).
- 2026-12-05 · `next.config.ts` du gabarit Next 16.5 active `cacheComponents` · conservé : ADR-02 repose sur `'use cache'`. Conséquence : tout accès à `params`/`cookies()` doit être sous `<Suspense>`.
- 2026-12-05 · `eslint-plugin-boundaries` ^7 : l'API a changé (`policies`, `fileInternalPath`) · règles écrites pour la v7 (vérifié avec Context7) ; un import volontaire d'un autre module ou de `src/server/admin` depuis un module échoue bien au lint.
- 2026-12-06 · Gate de duplication (Q2, D-002) · `jscpd` ^5.4.3 ajouté en devDependencies · détecteur exigé par `quality-gates.md` ; hors liste de la section 12 de l'architecture, donc noté ici comme le demande `dependency-security.md`.
- 2026-12-06 · Gate de couverture (Q1, D-001) · `@vitest/coverage-v8` ^5.1.2 ajouté en devDependencies · rapport V8 du gate de couverture, aligné sur `vitest` 5.1.2 ; hors liste de la section 12 de l'architecture, donc noté ici comme le demande `dependency-security.md`.
- 2026-12-06 · ADR-02 et H.10 demandent des redirections « 301 » sans lecture en base dans le proxy · Next.js n'émet depuis un layout que 307 ou 308 (`permanentRedirect` = 308, vérifié avec Context7) · 308 pour domaine non principal et slug différent.
- 2026-12-06 · E.9 : `get_agency_by_host(p_host)` ne prend pas `p_agency` · exception admise pour cette seule fonction.
- 2026-12-06 · ADR-13 : écriture SQL entre modules par la fonction du module cible, mais `public_api.submit_inquiry` touche `rate_limit`, `contact`, `inquiry`, `property_daily_stats` et `notification` · fonction rattachée au module `crm` (migration préfixée `crm`), qui appelle `private.notify` et une fonction de limite de `platform` · à confirmer par Thibaut.
- 2026-12-06 · E.3 `commission_value numeric(10,2)` contre « montants entiers » · `numeric(10,2)` conservé (pourcentage, mois) avec un CHECK qui impose un entier quand `commission_kind = amount`.
- 2026-12-06 · H.10 « espace insécable fine » · milliers séparés par U+202F, espace U+00A0 avant « FCFA » ; les tests de format comparent ces caractères exacts.
- 2026-12-06 · `private.audit` et `private.notify` (architecture 9.8) absentes de D.4 · créées au MVP (T-22, T-23).
- 2026-12-06 · BO-12 « demander un changement » de domaine (B-54) sans écran ni destinataire défini · bouton qui ouvre un e-mail préparé vers une adresse provisoire dans `src/i18n/fr.ts` ; destinataire à fixer par Thibaut.
- 2026-12-06 · Lecture publique avec `'use cache'` · `src/lib/supabase/server.ts` dépend des cookies ; un client sans cookie, à clé publiable, est créé dans `src/server/public/`.
- 2026-12-06 · `docs/textes-mvp.md` (T-68) absent · textes provisoires dans `src/i18n/fr.ts`, textes légaux marqués `// À VALIDER : juriste`.
- 2026-12-06 · Plan E6 demande un arrêt par espace, `PROMPT.md` un seul arrêt en fin d'E6 · `PROMPT.md` prime ; une ligne de journal par lot.
