# S5I5 · 0cbd3acd · 252 actions, 756 champs

La projection du demi-tour et de l’obstacle est plus fidèle. La hauteur hors champ et plusieurs liens avec les repères restent à reprendre.

## Source et contrôles

Source `0cbd3acde3adbd5c27c9aea7407f348d7f6c3b32`, exécution 48555376899, artefact 16410667475, 41884481 octets. Le SHA-256 recalculé du ZIP est `15616ed76bc466c2f13c812c8627a6e37f1ab16758c0e0fa6d62252e10f7d36d`. Les CRC, les 252 emplacements et empreintes de lignes, les textes, les références et les deux états publics de chaque action ont été contrôlés. Départ au niveau 1, 8 niveaux obtenus en 252 actions. Trace, effets, préfixes et budgets identiques à F.

Comparaison avec `b525faabad37ac45a63c6fc51a8fb4ca7983f799` sur les mêmes gestes. 133 Why, 0 Check et 0 Observed ont changé. Les 623 autres textes composés sont identiques. Les commandes, les textes hérités, les faits, les témoins, les références et les retours publics sont égaux, sans normaliser les identifiants. Les 61 actions de l’ancienne matrice b525faab concordent sur les deux textes et leurs faits avec ce reçu historique. Sur ces 183 jugements, 34 changent ici. La matrice jointe donne chaque ancienne décision confrontée et la raison du jugement courant.

Les 8 plateaux initiaux et les 252 premières images de retour ont été lus dans l’ordre. Les trames de la base ont été réutilisées après vérification de leur identité. Au changement de niveau, la première image de l’animation donne la géométrie gagnante. Le passage officiel seul ne la démontre pas. Les coordonnées ci-dessous comptent les pixels à partir de 1, horizontalement puis verticalement.

| Champ | Blanc proposé | Orange conservé |
| --- | ---: | ---: |
| Why | 243 | 9 |
| Check | 63 | 189 |
| Observed | 3 | 249 |

**3,6/5 sur ces 252 actions.** Clarté 3, fidélité 3, continuité 3, preuves 4 et couverture mécanique 5 pour 50/50. Les formulations de comparaison restent parfois longues. Les retours génériques interrompent le lien entre l’essai et la reprise. Le score mécanique mesure la présence des trois textes et des preuves. Les propositions de blanc restent à intégrer dans le registre commun.

## Parcours à ouvrir dans Playground

Les numéros A sont globaux. Les numéros entre parenthèses sont locaux au niveau.

- **L1 A6–8 (6–8)**. Après la mesure de trois pixels, le dernier pas vert s’arrête à 24. Les mesures du bord de chaque jauge concordent pour les treize gestes. Le bouton jaune demande un nouvel essai.
- **L2 A14–17 (1–4)**. À A14, « The bars remain in the same arrangement. The markers stay in place. » devient « The board did not change after Click at pixel (7, 58). » Les 4 096 cellules sont identiques, comme à A20 et A23. À A17, seul (63,64) change sous la zone de jeu. Le texte « 1 pixel changed. » omet que les barres et le repère restent fixes. Les quatre cycles d’essai et retour sont suivis jusqu’à A25, puis le trajet à droite, en haut, à droite et en bas rejoint (53,32) à A51.
- **L3 A68–69 (17–18) et A80–81 (29–30)**. Les obstacles dégagés, la barre cyan avance sur (44,29), puis la rose vise (50,29). **L4 A107–108 (19–20)** déclenche l’extension simultanée des cinq barres jaunes.
- **L5 A124–125 (6–7) puis A144–146 (26–28)**. L’alignement cyan (38,26) est provisoirement défait. Le second repère atteint (23,38) avant le retour du premier. À A125, l’héritage dit « This press is on a collision-free route to the target at row 26, column 38. » Le candidat dit « The alignment requires the brown mark at pixel (14, 20) to reach the marked target at pixel (23, 38). » et « The overlap of the bars would block the modeled route after 1 press if SIC does not issue the current press. » Comparer `target.at`, `before.markers[5]`, `expected.markers[5]` et `markerDependency.target`.
- **L6 A147–148 (1–2)**. Le premier retour place le repère en (44,2). L’autre sens est écarté par la projection opposée. Le geste suivant emploie le sens mesuré. A173 et A218 sont de nouveaux essais, sans confirmation antérieure supposée.
- **L7 A194–196 (23–25)**. À A195, « Turning at row 41, column 14 puts the linked bars into the orientation needed for the route around the obstacle. » devient « The blue control at pixel (40, 52) can produce a half turn of the blue bar at pixel (13, 41) around pixel (14, 41). A quarter turn would point the blue bar at pixel (13, 41) toward the green bar at pixel (16, 40). » Le modèle retient deux quarts de tour pour cette pression, le pivot (14,41) et le parent vert. Le repère va de (14,44) à (14,38) puis à (14,35). Le retour d’A194 soutient la continuation, distinct du calcul d’orientation.
- **L7 A209–216 (38–45)**. Le repère supérieur s’écarte, le bras rouge pivote, le repère inférieur rejoint (26,17), puis le second pivot rouvre le passage. A214 (43) hérite de « The bar starting at row 7, column 14 turns from horizontal to vertical. » Son Check devient « Check whether the red bar at pixel (14, 7) has the width of 3 pixels and the height of 14 pixels at pixel (13, -5). » La boîte brute [12,−6,14,7] est limitée par le champ [0,0,63,49]. Le contrôle public porte sur 3 × 8 pixels. À A216 les deux cibles sont occupées.
- **L8 A218–219 (2–3)**. À A219, « Turning at row 34, column 50 puts the linked bars into the orientation needed for the route around the obstacle. » devient « The yellow control at pixel (50, 19) can produce a counterclockwise rotation of the yellow bar at pixel (49, 33) around pixel (50, 34). » A218 départage les hypothèses par le bras bleu à (49,30) contre (49,37). La rotation suivante l’envoie à (46,33). **A246 et A249–252 (30 et 33–36)** montrent 27 lignes de la barre verte de droite. À A249, « Check whether the green bar at pixel (49, 37) has the width of 3 pixels and the height of 32 pixels at pixel (49, 37). » Le repère gauche poursuit vers (20,44).

## Preuves et suite

Les projections de 95 actions de dégagement et de 106 actions à pivots concordent avec la pose avant et la première image après. Aux trois sondages de rotation, la projection opposée ne correspond à aucune image. Les dimensions des jauges et les corps colorés des 51 premières actions ont été mesurés séparément. Les 130 démonstrations par omission ont été recalculées avec les seules données de la suite retenue. Les 102 reprises sont rattachées au retour précédent. Les 11 contrôles natifs ouverts restent ouverts.

La longueur initiale a disparu dans 188 contrôles. A214 est hors champ et les cinq contrôles du bas demandent la dimension intégrale. A211 et A214 attribuent au bras rouge une extension ultérieure absente de la suite. À A125, le bénéficiaire est indiqué mais la cible de la barre cyan disparaît. A209–210 exigent encore de déduire le mouvement du repère supérieur. À A219, A228 et A235–236, le carré jaune tourne dans le modèle mais conserve les mêmes pixels. Sa seule orientation ne situe pas le bras à suivre. Le producteur commun du retour doit conserver le déplacement utile, le résultat des hypothèses ou la géométrie gagnante. Un test commun doit distinguer A14 de A17, puis demander le repère du retour à A147 et le bras bleu à A218. À A252, exiger la position atteinte dans l’animation avant la mention officielle de fin.

**Prochaine action.** Ouvrir L7 A214 et L8 A246 dans le reçu de la série 14 pour confronter le rectangle entier et la zone effectivement visible.
