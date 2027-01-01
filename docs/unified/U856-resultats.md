# U856b · Garder des obligations ouvertes après une réussite locale

[Protocole](U856-protocole.md) · [Fiche du niveau 6](distillation/LS20-L6.md) · [Registre HK](U850-distillation.md) · [40 départs](evidence/U856b-general.json.gz) · [Retraits](evidence/U856b-cases.json.gz) · [270 niveaux](evidence/U856b-levels.json.gz)

K instruit atteint **16/40 et 130/270**, un crédit supplémentaire sur LS20 par rapport à U855b. Aucun autre score ou trajet ne change face à ce précédent élève. Face au témoin actuel, les 119 crédits sont conservés. Onze s’ajoutent, dont deux premières ruptures franchies (CATR 1 et LS20 2) et neuf niveaux ensuite accessibles. Un jeu jusque-là sans crédit est entièrement terminé, CATR. H reste à 40 jeux, 270 crédits et 7 078 gestes. Ce sont des départs ouverts au développement. Le verdict indépendant ne change pas.

| Axe | Ce que le modèle a construit | Retrait et limite |
|---|---|---|
| G | Trois cadences de huit pas, un itinéraire dans le temps, une réserve pour la transformation après la première cible | Partir avec seulement trois unités au 252 rend la suite impossible. Le classement qui néglige la recharge garde les gestes jusqu’au 281 mais épuise les transitions. Vérifier ensuite une scène où le moyen utile est masqué. |
| M | Affectation de trois fonctions, puis besoin de tester une modification partielle au lieu de reconstruire tout le trajet. La question au 268 change effectivement le geste. | Sans cette question, les recherches sont épuisées au 274. Le calcul direct et le catalogue plat munis des mêmes possibilités retrouvent la suite. Le prochain test porte sur la liaison à une fonction dont seule une partie est visible. |
| R | À l’arrivée, maintien de la seconde obligation et contrôle de la disparition au départ. Quatre changements de forme avec maintien de l’encre attendus et constatés. | Une mauvaise phase ou l’absence du constat de libération enlèvent le gain. La pause sur immobilité et l’interpolation ne sont pas nécessaires ici. Il reste à différencier disparition et sortie du champ de vue. |

## Attribution H → K

Sur LS20, le cours précédent, l’ajout temporel seul et l’ajout de complétude seul donnent chacun 5/7. Ensemble ils donnent 6/7, **interaction +1 crédit**. Les mêmes ajouts conservent les cinq autres scores ciblés. La projection seule améliore la sélection d’un lieu mais le montage à deux obligations n’est admissible qu’avec les deux leçons. Cette dépendance est en partie construite dans les conditions du programme. Le décalage de la phase, la réserve supprimée ou l’observation requise puis occultée sont plus informatifs que ce seul croisement.

À préfixe public identique au geste 211, U855b et le nouveau lecteur disposent de 283 150 transitions. Avant envoi, le premier consomme 6 025 transitions et 58 développements, le second 11 850 et 61. Le premier cherche vers le haut et le second vers la gauche car les marques mobiles ne sont plus prises pour des destinations fixes. Avec le même nouveau noyau et le cours précédent, il reste à cinq crédits, avec 225 gestes au lieu de 220 sur U855b. Au 219, la planification temporelle elle-même change pour la première fois le geste face à la seule projection temporelle.

Le redémarrage restitue les trajectoires et les choix de l’élève instruit sans H. Les déclarations sont converties explicitement, les lois sont reconstruites pendant le niveau. Le calcul passif modifie le déroulement de LS20 dès le 58 sans effet sur les crédits. La consultation tardive (bras `late`) préserve LS20 et perd les six niveaux de CATR. Cette interférence justifie de conserver la formation anticipée. Le bras `first` retire la jointure et affecte aussi les niveaux plus anciens.

Le lecteur instruit effectue 320 consultations mesurées, en 242,5 ms au total, médiane 0,265 ms, p95 2,864 ms, maximum 28,776 ms, hors perception et coût général de la décision. Il émet 277 gestes rattachés au calcul commun. Les 11 crédits supplémentaires sont tous associés à son usage, avec réserve sur l’attribution individuelle des niveaux débloqués en cascade. Il reste 24 niveaux ouverts sans résolution et 116 non atteints.

## Mesures sur 40 départs

Cinq séries appariées, 21012 gestes rejoués. Le précédent K isolé U851b est la référence des colonnes +, − et Identiques. L’égalité porte sur la trajectoire du jeu. Temps en ms, chargement médian du lecteur et durée de décision avant émission. Pic de mémoire en Kio. CPU cumulé des processus. Les exécutions concurrentes limitent la comparaison des durées. Les refus de dépense ne donnent aucun dépassement du plafond de 32 branches.

| Variante | Jeux | Niveaux | Gestes | + | − | Identiques | Nœuds | Transitions | Coupures | CPU | Chargement médian | Choix médian | p95 | max | Pic |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| empty | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11220483 | 3 | 151309 | 549.1 | 6.42 | 14.77 | 2658.0 | 351264 |
| active | 16 | 130 | 4379 | 11 | 0 | 38 | 471676 | 12562264 | 3 | 155650 | 495.0 | 6.37 | 14.59 | 1991.2 | 350184 |
| passive | 15 | 119 | 4080 | 0 | 0 | 39 | 458194 | 11304705 | 3 | 145684 | 511.8 | 5.97 | 12.44 | 2602.3 | 350164 |
| unlinked | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11223098 | 3 | 164355 | 555.8 | 7.06 | 16.42 | 2582.6 | 351048 |
| restart | 16 | 130 | 4379 | 11 | 0 | 38 | 471676 | 12562264 | 3 | 160399 | 547.9 | 6.31 | 14.88 | 2517.3 | 349188 |

| Source de développement | K sans leçon | K instruit | H conservé |
|---|---|---|---|
| 5 officiels locaux | 3 jeux, 21/33, 415 gestes | 3 jeux, 26/33, 676 gestes | 5 jeux, 33/33 |
| 35 créations | 12 jeux, 98/237, 3672 gestes | 13 jeux, 104/237, 3703 gestes | 35 jeux, 237/237 |

## Contrôles ciblés

7785 gestes rejoués sur six cas de développement. Les deltas de cette table se rapportent à l’élève instruit précédent. La colonne Formation agrège les compteurs de perception, de mobilisation et de construction enregistrés par l’extension avant décision. Les nœuds et les transitions couvrent le moteur entier. Les mesures n’impliquent aucun avantage sur le coût tant que les suites obtenues diffèrent.

| Variante | Niveaux | Gestes | + | − | Choix avec l’extension | Formation | Nœuds | Transitions | CPU ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| previous | 14 | 314 | 0 | 0 | 184 | 155221 | 10362 | 1511689 | 13089 |
| timed | 14 | 321 | 0 | 0 | 184 | 156877 | 10145 | 1506561 | 12855 |
| separate | 14 | 314 | 0 | 0 | 184 | 155862 | 10362 | 1512330 | 12090 |
| joined | 15 | 414 | 1 | 0 | 277 | 183944 | 15683 | 1739743 | 14198 |
| fixed | 14 | 313 | 0 | 0 | 190 | 160082 | 11048 | 1523012 | 12934 |
| latebeat | 14 | 316 | 0 | 0 | 184 | 160774 | 17970 | 1728433 | 12011 |
| bypass | 14 | 309 | 0 | 0 | 184 | 149149 | 10012 | 1480392 | 10620 |
| space | 14 | 336 | 0 | 0 | 212 | 162545 | 11489 | 1550323 | 11605 |
| clock | 15 | 414 | 1 | 0 | 277 | 183944 | 15683 | 1739743 | 12290 |
| covered | 15 | 414 | 1 | 0 | 277 | 183944 | 15683 | 1739743 | 12526 |
| closer | 14 | 307 | 0 | 0 | 184 | 156348 | 19460 | 1752255 | 12384 |
| deferred | 14 | 348 | 0 | 0 | 225 | 168780 | 11739 | 1563644 | 12542 |
| myopic | 14 | 341 | 0 | 0 | 218 | 163997 | 10443 | 1517929 | 11199 |
| depleted | 14 | 370 | 0 | 0 | 247 | 171426 | 17611 | 1752258 | 13525 |
| exact | 14 | 363 | 0 | 0 | 240 | 174449 | 13114 | 1617553 | 12669 |
| uniform | 14 | 328 | 0 | 0 | 205 | 163319 | 16238 | 1669268 | 13369 |
| optimistic | 14 | 322 | 0 | 0 | 207 | 161093 | 9158 | 1462945 | 11714 |
| unadapted | 11 | 194 | 0 | 3 | 88 | 101852 | 2569 | 1058088 | 10541 |
| direct | 15 | 414 | 1 | 0 | 277 | 152147 | 15683 | 1707946 | 12291 |
| reverse | 15 | 414 | 1 | 0 | 277 | 183944 | 15683 | 1739743 | 13745 |
| flat | 15 | 414 | 1 | 0 | 277 | 188048 | 15683 | 1743847 | 13557 |
| first | 4 | 122 | 0 | 10 | 0 | 30361 | 691 | 395875 | 8557 |
| late | 9 | 383 | 1 | 6 | 244 | 134814 | 15575 | 1200532 | 13417 |

## Reproduction et suite

Gel `7ac6f16f588a3c560b40bdac639278aac5b85fe4`. [Comparaisons](../../scripts/unified/transmission/timing.mjs) et [vérificateur](../../scripts/unified/transmission/timing-results.mjs) côté examinateur. Commande avec Node 24 pour relire les archives et recalculer les verdicts.

```powershell
node --max-old-space-size=6212 scripts/unified/transmission/timing-results.mjs
```

K s’arrête au niveau 7 après 14 gestes. L’examen initial de la correspondance se termine alors que la référence est hors champ. Il faudra vérifier ce que l’élève peut retenir de ses propres acquisitions dans la seule partie en cours et quand une nouvelle observation justifie de rouvrir la comparaison. Aucun élargissement des droits, changement de pilote ou essai du jury.
