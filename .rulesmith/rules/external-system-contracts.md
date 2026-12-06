# External system contracts

## Commands
- Lint : `npm run lint`
- Types : `npx tsc --noEmit`
- Tests : `npm test`
- Base (dès E4, Docker requis) : `supabase db reset`

## Definition of Done
1. Un appel à un service externe passe par un seul module qui porte son contrat ; aucun appel direct depuis un écran.
2. La réponse brute est validée et normalisée à cette frontière (`errors-and-loading-states.md §The Normalized Error Type`).
3. Le service est moquable : un test utilise un faux qui garde la signature réelle.
4. `npm run lint`, `npx tsc --noEmit` et `npm test` sortent avec le code 0.

## When Blocked
- Un service répond autrement que prévu (statut, forme, délai) : arrête-toi, capture la réponse exacte, confirme le comportement réel, puis consigne-le ici avant d'étendre le code. N'ajoute pas un gestionnaire fondé sur une supposition.
- Un compte, une clé ou un domaine du fournisseur n'existe pas encore (e-mail, Turnstile, Supabase hébergé) : utilise la valeur factice de `.env.local` et signale-le ; ne commite jamais un vrai secret.
- Jamais : appeler un service tiers depuis le navigateur avec une clé secrète, réessayer automatiquement un envoi non idempotent.

## Supabase
- Trois clients, trois rôles : `src/lib/supabase/browser.ts` (clé publiable, navigateur), `src/lib/supabase/server.ts` (cookies avec `getAll` et `setAll`, Server Components et Actions), `src/server/admin/` (clé secrète, jamais exposée). [imposed: docs/architecture.md, section 12]
- Les migrations sont dans `supabase/migrations/`, préfixées par module ; la configuration d'authentification (URL de redirection, SMTP) est versionnée dans `supabase/config.jsonc`. Aucune modification manuelle de la base en démonstration ni en production.
- Le Storage a deux buckets publics : `property-media` (`{agency_id}/{property_id}/{uuid}-{list|detail|og}.{webp|jpg}`) et `agency-assets` (`{agency_id}/logo-{uuid}.{webp|png}`) ; la politique revérifie la permission sur le premier segment du chemin.
- Envoi des photos : une Server Action vérifie `property.update`, puis émet une URL signée (`createSignedUploadUrl`) ; le navigateur envoie directement dans le bucket.
- Les tâches planifiées sont des jobs pg_cron : SQL pur dans la base, ou appel HTTP vers `/api/jobs/*` avec le Bearer `JOBS_SECRET` (URL et secret lus dans Vault).

## E-mail
- Un fournisseur unique (Brevo ou Resend, L-1) sert deux chemins : le SMTP personnalisé de Supabase Auth (invitation, réinitialisation) et l'API derrière l'adaptateur `EmailSender` (notifications).
- Un événement métier écrit une ligne `notification` par `private.notify(...)` dans la même transaction que l'action ; `/api/jobs/notifications` l'envoie. Un échec d'envoi ne bloque jamais l'action ; 5 essais au plus avec un délai croissant, l'erreur dans `last_error`.
- Les destinataires sont désignés par permission, jamais par nom de rôle (matrice I du référentiel). Un visiteur n'a ni e-mail ni notification in-app au MVP.
- Les modèles d'e-mail sont en français et leurs textes sont dans `src/i18n/fr.ts`.

## Turnstile
- Le widget se charge sur P-05, P-06 et P-10 seulement. La Server Action vérifie le jeton auprès de Cloudflare avec `TURNSTILE_SECRET_KEY` avant tout appel à `public_api.submit_inquiry`. Un jeton absent ou invalide ne crée rien.

## WhatsApp
- Les liens `https://wa.me/<E.164 sans +>?text=<urlencodé>` sont construits dans l'écran par une seule fonction, et envoyés par le membre lui-même ; DIA n'envoie aucun message WhatsApp. Le numéro de l'agence vient de `agency.whatsapp_e164`.

## Not at MVP
- FedaPay, l'agrégateur SMS, les tuiles de carte, les notifications web et l'API Vercel arrivent avec la v1 et la v2 : aucun code ni variable pour eux au MVP.
