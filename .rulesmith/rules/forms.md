# Forms

## Commands
- Lint : `npm run lint`
- Types : `npx tsc --noEmit`
- Tests : `npm test`

## Definition of Done
1. Le formulaire utilise react-hook-form avec le schéma zod partagé du dossier du module, et la Server Action revalide avec ce même schéma.
2. Chaque cas invalide du schéma a un test qui vérifie l'erreur du bon champ et son message en français.
3. Chaque champ a un libellé visible et une cible tactile de 44 px au moins ; le formulaire se parcourt au clavier.
4. `npm run lint`, `npx tsc --noEmit` et `npm test` sortent avec le code 0.

## When Blocked
- Une limite de champ que le référentiel ne donne pas : arrête-toi, ne l'invente pas ; les limites connues sont dans H.10 (nom 2 à 80, message 1 000, titre 120, description 5 000).
- Jamais : fournir seulement la validation côté navigateur, ou réécrire un schéma à la main côté serveur au lieu de réutiliser le schéma partagé.

## Schema and Validation
- Un schéma zod 4 par formulaire, dans le module propriétaire, importé par le composant et par la Server Action : un seul schéma, deux validations.
- La validation côté navigateur est de l'ergonomie, pas de la sécurité : la Server Action valide toujours à nouveau.
- Le schéma normalise avant d'écrire : numéro en E.164 (libphonenumber-js, pays TG par défaut), texte coupé, e-mail en minuscules.
- Les messages d'erreur viennent de `src/i18n/fr.ts` ; ils disent quoi corriger sans accuser (« Cette adresse e-mail est incomplète. »).

## Public Forms (P-05, P-06, P-10)
- Champs de la demande de visite : nom, WhatsApp, jour (aujourd'hui à J+30), moment (matin, après-midi, indifférent), message facultatif, consentement.
- Chaque formulaire public porte le widget Turnstile (`@marsidev/react-turnstile`) ; la Server Action vérifie le jeton côté serveur avant tout appel à `public_api.submit_inquiry`.
- Le consentement est une case à cocher non cochée par défaut ; l'envoi enregistre `consent_at` et `consent_source = web_form` (TRA-06).
- Limites : 5 envois par numéro et 20 par IP et par heure ; au-delà, « Trop de demandes, réessayez dans une heure. » et rien n'est créé.
- Après l'envoi, redirection vers P-07 ou P-11, qui annonce `response_delay_hours`. Un envoi réussi n'efface pas un formulaire resté ouvert avec une erreur.
- Le champ téléphone a un sélecteur d'indicatif avec +228 présélectionné ; la saisie « 90 00 00 00 » est acceptée.

## Server Errors
- Une erreur de validation côté serveur se rattache au champ qui l'a causée (`fields`), pas à un message global.
- L'échec de la Server Action n'efface pas la saisie. La connexion, l'invitation et la réinitialisation donnent le même message que l'adresse existe ou non.

## Multi-step Forms (assistant de bien B-10 à B-14)
- L'assistant a 5 étapes (informations, conditions, caractéristiques, photos avec couverture, localisation publique et privée) ; chaque étape est valide avant la suivante et le brouillon est gardé à chaque étape.
- Les règles de publication de F.1 (prix, au moins `min_photos` photos, une couverture, un type, une transaction, une ville, un quartier) sont vérifiées par la Server Action de publication, pas seulement affichées.
- Une action destructive (archiver, annuler, désactiver) demande une confirmation dans une feuille, et propose le motif quand il est obligatoire.

## Gates
```yaml
gates:
  - id: no-unvalidated-server-action-input
    rule: forms.md §Schema and Validation
    on: "src/modules/*/actions.ts"
    forbid: 'formData\.get\([^)]*\)\s*as\s'
```
