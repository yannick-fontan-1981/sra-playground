# RS-09W · Préserver les acquis pendant une correction

Le moteur retrouve dix niveaux aux mêmes coûts. Il distingue maintenant une relation à maintenir sans interruption d’un acquis qui peut être rétabli plus tard. Le calcul est [commun](../../../../src/sic/inner-voice-correction.ts) à deux [lecteurs](../../../../src/sic/correction-readers.ts). Voir le [protocole](PROTOCOLE.md) et les [mesures](parcours.json).

| Depuis L1 | Gestes par niveau | Décisions avec P16 | Dont perte prévue | Interruptions distinctes | Rétablissements visibles ensuite |
|---|---|---:|---:|---:|---:|
| HANO | 6, 10, 14, 30 | 19 | 8 | 4 | 2 |
| VOIS | 14, 18, 34, 23, 36, 71 | 33 | 14 | 6 | 4 |

### Que prévoit Inner Voice ?

- Dans les piles, chaque largeur unique est reconnaissable. La base qui correspond déjà au début de la pile finale doit rester en place. Au L4, la largeur 7 quitte la référence au geste cumulé 40. Le même rôle est lu à nouveau après le geste 48. La largeur 11 est rétablie au geste 58 après la perte du geste 42.
- Sur la grille, c’est l’occupation d’une place qui compte. Un autre membre peut y revenir. L’engagement porte sur les positions, sans conclure sur les couleurs. Au L6, quatre rétablissements sont mesurés aux gestes cumulés 158, 168, 180 et 184. Le geste 184 libère aussi une autre place.
- La dernière commande de HANO L3 et L4 et de VOIS L5 et L6 change de niveau. Les quatre retours restent indéterminés dans cette extraction. Ils demandent une mesure dans la scène précédente.
- Le calcul commence sur les relations retrouvées dans le niveau courant. HANO présente un acquis et un manque dès L1 au geste 5. Pour VOIS la première correction complète avec un acquis apparaît au L3. La vérification de chaque déplacement reste active. Une reprise du raisonnement recalcule la suite. P10 doit suivre la responsabilité d’un geste à travers ces reprises.

### Retraits locaux sur les mêmes preuves

C27 exige une relation satisfaite et une relation insatisfaite dans le même ensemble. Son retrait suspend les 52 corrections. C10 exige qu’un acquis à rétablir et le besoin de poursuivre soient visibles ensemble. C18 exige une seconde contribution pendant l’interruption. Une pièce simplement immobile ne suffit pas. Retirer C10 ou C18 suspend les mêmes 22 autorisations, tout comme déclarer chaque acquis intouchable. Les effets se recouvrent. Le retrait d’une commande au budget nécessaire interdit les 52 suites complètes. Cette mesure porte sur le contrôle du plan proposé, sans établir le comportement d’un autre plan ni une victoire causée par P16.

### Reproduction et limites

- Moteur `46d8a60c3`, un seul passage depuis L1 par jeu en SIC actif, mêmes plafonds que 06M. [L’archive](archive.mjs) compare les empreintes, les actions, les effets publics et les longueurs des séries, et rattache les lectures aux décisions réellement exécutées. Deux prévisions du même retour comptent pour une seule interruption.
- `node docs/diagnostics/sic-raisonnement-symbolique/rs09w/verify.mjs` réévalue les retraits sur les mesures conservées sans réexécuter les jeux. Insérer un autre acquis en maintenant le total d’occupations contredit chacun des six rétablissements vérifiés.
- Les tests déplacent et renversent les dispositions, changent la commande et l’échelle, refusent les doublons, les sources périmées et les bases déplacées. Une expérience de voisinage partielle avait été écartée par erreur. La correction `07a095202` réserve le contrôle complet aux plans annonçant une arrivée sur le dernier emplacement. Sur cette révision, typage, 883 tests ciblés et continuité sur les 202 niveaux protégés avec leurs tickets conservés passent. Les parcours ci-dessus précèdent cette correction. Le prochain passage depuis L1 inclura le suivi des obligations et les retours en fin de niveau.
