# P14 — premier cycle causal

Source mesurée : `b60df8f1c3d19de7f18245522e7129b07ffd5873`. Graine : `26112814`.

**84/84 situations certifiées**, 96 mondes de développement. 14 diagnostics de budget séparés.

V0 désigne le prototype optimiste du nouveau composant ; ce n’est pas le moteur SIC natif figé.

| Famille | Quota | Franchissements V0 | Franchissements corrigés | Prévisions réfutées V0 → corrigé |
| --- | ---: | ---: | ---: | ---: |
| Effet différé après relâchement | 12 | 12/12 | 12/12 | 60 → 0 |
| Maintien requis et révocation | 12 | 12/12 | 12/12 | 80 → 0 |
| Fenêtre périodique autonome | 12 | 12/12 | 12/12 | 42 → 0 |
| Expiration depuis création ou renouvellement | 12 | 12/12 | 12/12 | 63 → 0 |
| File de deux contrôleurs | 12 | 12/12 | 12/12 | 22 → 0 |
| Visibilité partielle et états intermédiaires | 12 | 8/12 | 12/12 | 40 → 0 |
| Délai ou commande active suivante | 12 | 24/24 | 24/24 | 190 → 0 |

| Mesure (mondes cumulés) | V0 | Corrigé |
| --- | ---: | ---: |
| Franchissements vérifiés | 92 | 96 |
| Victoires du simulateur | 92 | 96 |
| Traversées dangereuses exécutées | 4 | 0 |
| Valeurs futures vérifiées | 562 | 318 |
| Fenêtres exploitables ratées | 5 | 27 |
| Risques réels évités par décision suspendue | 569 | 203 |
| Préparations pendant attente | 187 | 127 |
| Suspensions suivies de franchissement | 90 | 53 |
| Gestes | 915 | 899 |
| Ticks de jeu | 1059 | 1043 |
| États de recherche cumulés | 41724 | 84456 |

Première prédiction utile (ticks) : {"count":96,"minimum":1,"median":7,"maximum":17,"mean":7.385416666666667}.

Ablations historiques : 77 changements exécutés validés, dans 7 mécaniques ; 77 accès retrouvés, 19 sans changement isolé.
L’observation courante, le checkpoint physique et le budget restant sont conservés. Un rejeu sans retrait reproduit le parcours original.

Invariance : 84 transformations hors quota, 0 différences de trace publique normalisée.

Temps mural cumulé des épisodes (hors oracle/ablations) : V0 2.509 s ; corrigé 21.741 s. Ce temps ne remplace pas les ticks de jeu.

## Portée

Les observations et franchissements sont vérifiés par un interpréteur indépendant. Les prédictions sont enregistrées avant leur retour, avec prémisses, période de validité et invalidations. Une prédiction réfutée ne supprime pas une victoire réellement obtenue.
47 épisodes réussis conservent plusieurs classes causales compatibles : leur preuve porte sur la décision sûre commune, pas sur une cause unique.
Les traces JSON conservent les expériences manquantes et le travail sûr restant dans les cas indiscernables. Les tickets V6 construits et les témoins EVAS/G50T ont des bilans distincts. Aucun jeu réservé n’est exécuté.

## Graines de développement

| Famille | Graine |
| --- | ---: |
| delay | 2679704215 |
| held | 1038123100 |
| periodic | 3676839429 |
| expiry | 2035520970 |
| queue | 379261875 |
| stages | 3032656248 |
| ambiguous | 1376397089 |
