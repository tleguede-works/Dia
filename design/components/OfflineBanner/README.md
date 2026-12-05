# OfflineBanner

Bandeau d'état du réseau, pensé pour une connexion qui coupe : il rassure sur ce qui reste possible.

**Fournit** : `pending` (actions en file), `online` (affiche le retour de connexion).

- Rester visible tant que le réseau est coupé ; disparaître seul 4 s après le retour.
- Ne pas bloquer l'écran : la consultation continue, les envois attendent.
