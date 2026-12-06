# Décisions de l'agent

Format : date · question · choix · raison.

- 2026-12-05 · Docker absent du conteneur de travail, donc `supabase start` et `supabase test db` impossibles ici · E1 se vérifie sans base locale ; les migrations (E4) seront écrites et validées par lecture et, si possible, sur un Postgres installé hors Docker · À lancer sur la machine de Thibaut avant la fin d'E4 : `supabase start && supabase db reset && supabase test db`.
- 2026-12-05 · `docs/architecture.md` (§7, §11, T-10) cite `supabase/config.toml` · la CLI Supabase ^3 génère `supabase/config.jsonc` · On garde `config.jsonc` (fichier de la CLI) ; SMTP et URL de redirection y sont configurés (SMTP commenté tant que le compte L-1 n'existe pas).
- 2026-12-05 · `next.config.ts` du gabarit Next 16.5 active `cacheComponents` · conservé : ADR-02 repose sur `'use cache'`. Conséquence : tout accès à `params`/`cookies()` doit être sous `<Suspense>`.
- 2026-12-05 · `eslint-plugin-boundaries` ^7 : l'API a changé (`policies`, `fileInternalPath`) · règles écrites pour la v7 (vérifié avec Context7) ; un import volontaire d'un autre module ou de `src/server/admin` depuis un module échoue bien au lint.
- 2026-12-06 · Gate de duplication (Q2, D-002) · `jscpd` ^5.4.3 ajouté en devDependencies · détecteur exigé par `quality-gates.md` ; hors liste de la section 12 de l'architecture, donc noté ici comme le demande `dependency-security.md`.
- 2026-12-06 · Gate de couverture (Q1, D-001) · `@vitest/coverage-v8` ^5.1.2 ajouté en devDependencies · rapport V8 du gate de couverture, aligné sur `vitest` 5.1.2 ; hors liste de la section 12 de l'architecture, donc noté ici comme le demande `dependency-security.md`.
