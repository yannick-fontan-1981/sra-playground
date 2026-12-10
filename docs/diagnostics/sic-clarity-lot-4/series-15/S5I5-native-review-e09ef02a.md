# S5I5 · e09ef02a · 252 actions, 756 champs

Le geste temporaire, son bénéficiaire et le témoin du sens de rotation se retrouvent maintenant sur le plateau. Le retour composé reste trop général dans 249 cas.

## Source et contrôles

Source `e09ef02afc05fd5d1d4b2817136d5da0c77a8ef0`, exécution 48559107195, artefact 16411527801, 77233996 octets. Le SHA-256 recalculé du ZIP est `f5f44b56188f50e3a6366435901f0855909ff7407b35f55cf1310e2635793f2a`. Les CRC, les 252 emplacements et empreintes de lignes, les textes, les références et les deux états publics de chaque action ont été contrôlés. Départ au niveau 1, 8 niveaux obtenus en 252 actions. Trace, effets, préfixes et budgets identiques à F.

Comparaison avec `39bb2c629a198fc8a1d2b2d4c1c1e800e1d3c96b` sur les mêmes gestes. 10 Why, 0 Check et 0 Observed ont changé. Les 746 autres textes composés sont identiques. Les commandes, les textes hérités, les faits, les témoins, les références et les retours publics sont égaux, sans normaliser les identifiants. Les 61 actions de l’ancienne matrice b525faab concordent sur les deux textes et leurs faits avec ce reçu historique. Sur ces 183 jugements, 0 changent ici. La matrice jointe donne chaque ancienne décision confrontée et la raison du jugement courant.

Les 8 plateaux initiaux et les 252 premières images de retour ont été lus dans l’ordre. Les trames de la base ont été réutilisées après vérification de leur identité. Au changement de niveau, la première image de l’animation donne la géométrie gagnante. Le passage officiel seul ne la démontre pas. Les coordonnées ci-dessous comptent les pixels à partir de 1, horizontalement puis verticalement.

| Champ | Blanc proposé | Orange conservé |
| --- | ---: | ---: |
| Why | 252 | 0 |
| Check | 252 | 0 |
| Observed | 3 | 249 |

**4,1/5 sur ces 252 actions.** Clarté 4, fidélité 4, continuité 3,5, preuves 4 et couverture mécanique 5 pour 55/55. Les formulations de comparaison restent parfois longues. Les retours génériques interrompent le lien entre l’essai et la reprise. Le score mécanique mesure la présence des trois textes et des preuves. Les propositions de blanc restent à intégrer dans le registre commun.

## Parcours à ouvrir dans Playground

Les numéros A sont globaux. Les numéros entre parenthèses sont locaux au niveau.

- **L1 A6–8 (6–8)**. Après la mesure de trois pixels, le dernier pas vert s’arrête à 24. Les mesures du bord de chaque jauge concordent pour les treize gestes. Le bouton jaune demande un nouvel essai.
- **L2 A14–17 (1–4)**. À A14, « The bars remain in the same arrangement. The markers stay in place. » devient « The board did not change after Click at pixel (7, 58). » Les 4 096 cellules sont identiques, comme à A20 et A23. À A17, seul (63,64) change sous la zone de jeu. Le texte « 1 pixel changed. » omet que les barres et le repère restent fixes. Les quatre cycles d’essai et retour sont suivis jusqu’à A25, puis le trajet à droite, en haut, à droite et en bas rejoint (53,32) à A51.
- **L3 A68–69 (17–18) et A80–81 (29–30)**. Les obstacles dégagés, la barre cyan avance sur (44,29), puis la rose vise (50,29). **L4 A107–108 (19–20)** déclenche l’extension simultanée des cinq barres jaunes.
- **L5 A124–125 (6–7) puis A144–146 (26–28)**. L’alignement cyan (38,26) est provisoirement défait. Le second repère atteint (23,38) avant le retour du premier. À A125, l’héritage dit « This press is on a collision-free route to the target at row 26, column 38. » Le candidat dit « The current press can move the brown mark at pixel (35, 26) away from the marked target at pixel (38, 26) to pixel (32, 26). » et « The alignment requires the brown mark at pixel (14, 20) to reach the marked target at pixel (23, 38). » Comparer `target.at`, `before.markers[5]`, `expected.markers[5]` et `markerDependency.target`.
- **L6 A147–148 (1–2)**. Le premier retour place le repère en (44,2). L’autre sens est écarté par la projection opposée. Le geste suivant emploie le sens mesuré. A173 et A218 sont de nouveaux essais, sans confirmation antérieure supposée.
- **L7 A194–196 (23–25)**. À A195, « Turning at row 41, column 14 puts the linked bars into the orientation needed for the route around the obstacle. » devient « The blue control at pixel (40, 52) can produce a half turn of the blue bar at pixel (13, 41) around pixel (14, 41). A quarter turn would point the blue bar at pixel (13, 41) toward the green bar at pixel (16, 40). » Le modèle retient deux quarts de tour pour cette pression, le pivot (14,41) et le parent vert. Le repère va de (14,44) à (14,38) puis à (14,35). Le retour d’A194 soutient la continuation, distinct du calcul d’orientation.
- **L7 A209–216 (38–45)**. Le repère supérieur s’écarte, le bras rouge pivote, le repère inférieur rejoint (26,17), puis le second pivot rouvre le passage. A214 (43) hérite de « The bar starting at row 7, column 14 turns from horizontal to vertical. » Son Check devient « Check whether the visible region of the red horizontal bar at pixel (14, 7) has the width of 3 pixels and the height of 8 pixels at pixel (13, 1). » La boîte brute [12,−6,14,7] est limitée par le champ [0,0,63,49]. Le contrôle public porte sur 3 × 8 pixels. À A216 les deux cibles sont occupées.
- **L8 A218–219 (2–3)**. À A219, « Turning at row 34, column 50 puts the linked bars into the orientation needed for the route around the obstacle. » devient « The yellow control at pixel (50, 19) can produce a counterclockwise rotation of the blue bar at pixel (49, 30) around the yellow center at pixel (50, 34). » A218 départage les hypothèses par le bras bleu à (49,30) contre (49,37). La rotation suivante l’envoie à (46,33). **A246 et A249–252 (30 et 33–36)** montrent 27 lignes de la barre verte de droite. À A249, « The modeled height of the green bar at pixel (49, 37) changes from 29 pixels to 32 pixels. » Le repère gauche poursuit vers (20,44).

## Preuves et suite

Les projections de 95 actions de dégagement et de 106 actions à pivots concordent avec la pose avant et la première image après. Aux trois sondages de rotation, la projection opposée ne correspond à aucune image. Les dimensions des jauges et les corps colorés des 51 premières actions ont été mesurés séparément. Les 130 démonstrations par omission ont été recalculées avec les seules données de la suite retenue. Les 102 reprises sont rattachées au retour précédent. Les 11 contrôles natifs ouverts restent ouverts.

Le producteur commun du retour doit conserver le déplacement utile, le résultat des hypothèses ou la géométrie gagnante. Un test commun doit distinguer A14 de A17, puis demander le repère du retour à A147 et le bras bleu à A218. À A252, exiger la position atteinte dans l’animation avant la mention officielle de fin.

**Prochaine action.** À l’intégration commune, commencer par L2 A17, conserver le pixel extérieur au jeu comme information secondaire puis contrôler A147–148 et A218–219 avec le retour discriminant.

## Évolution sur la même portée

| Reçu | Why | Check | Observed | Note sur 5 |
| --- | ---: | ---: | ---: | ---: |
| b525faab | 169 | 63 | 3 | 3,4 |
| 0cbd3acd | 243 | 63 | 3 | 3,6 |
| 39bb2c62 | 245 | 252 | 3 | 4,0 |
| e09ef02a | 252 | 252 | 3 | 4,1 |

Ces nombres désignent des blancs proposés sur 252 gestes par canal. Les deux phrases sur le déplacement temporaire et le bénéficiaire permettent de retrouver les repères différents à A125, A209 et A210. À A218, l’hypothèse reste ouverte. A219, A228, A235 et A236 suivent le bras bleu, avec pour point de départ sa position effectivement mise à jour.

La direction retenue est prouvée par `directionKnown`, `hypothesis`, la pose et les retours comparés des sondages. Le producteur conserve une fenêtre de références récentes. A194, A195, A211 et A214 ne citent plus directement le retour d’A173. A235 et A236 ne citent plus directement celui d’A218. La matrice distingue la référence présente et le rapprochement chronologique vérifié, sans attribuer au geste précédent la découverte initiale. Un test commun de navigation des preuves doit préserver cette distinction.
