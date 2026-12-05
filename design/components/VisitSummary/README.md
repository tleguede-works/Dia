# VisitSummary

Carte récapitulative d'une visite réservée, réutilisée à la confirmation, dans « Mes visites » et côté agent.

**Fournit** : `property`, `district`, `photo` (ou `kind` pour l'illustration), `date`, `time`, `agent`, `reference`, `status`, `statusTone`, et `actions` (boutons ou ContactActions).

- Trois blocs de lecture (date, heure, agent) sur une bande séparée ; ils passent à la ligne sous 400 px au lieu de se serrer.
- Le bien se reconnaît à sa vignette, le statut se lit juste au-dessus du titre.
- Aucune donnée personnelle du visiteur sur la carte vue par un autre rôle que le sien.
