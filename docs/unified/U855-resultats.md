# U855b · Composer la substitution et le déplacement prolongé

[Protocole](U855-protocole.md) · [Fiches LS20 L3 à L5](distillation/LS20-L3-L5.md) · [Registre HK](U850-distillation.md) · [40 départs](evidence/U855b-general.json.gz) · [Retraits](evidence/U855b-cases.json.gz) · [270 niveaux](evidence/U855b-levels.json.gz)

**16 jeux et 129 niveaux sur 40 départs et 270 niveaux de développement**, contre 15 jeux et 119 niveaux pour K sans enseignement. Aucune perte de niveau ou de fin. 38 trajectoires identiques dont 37 avec décisions identiques jusque dans les preuves. Un premier crédit sur un jeu vierge, CATR, et un gain sur un jeu partiellement couvert, LS20. Les dix niveaux supplémentaires comportent deux premiers écarts et huit niveaux rendus accessibles par ces premiers écarts. Les 141 autres niveaux comprennent 23 tentatives, une observation sans geste et 117 niveaux non atteints.

Par rapport à U854b, **+3 niveaux sur LS20**, 39 trajectoires identiques dont 31 avec preuves identiques. Pas de jeu supplémentaire. H conserve 40/40 et 270 niveaux en 7 078 commandes, soit encore 24 jeux et 141 niveaux d’écart. Aucun résultat indépendant sur une famille nouvelle. Les trois niveaux approfondis ont tous servi au développement.

## Effet des deux leçons

Sur LS20 le cours de huit leçons dans le moteur actuel atteint 2 niveaux. Ajouter la seule substitution laisse le résultat à 2. Ajouter le seul prolongement laisse également le résultat à 2. Ensemble, 5 niveaux. L’interaction mesurée vaut **5 − 2 − 2 + 2 = 3 niveaux**. Le gain directement observable au premier obstacle est d’un niveau. Les deux suivants sont également rendus possibles par la reconnaissance du cycle et le maintien d’un attribut. Les retraits sont tous joués depuis la première image. Un arrêt antérieur empêche d’isoler le gain d’une intervention sur un niveau ultérieur.

| Axe | Ce que le moteur reconstruit | Contrôle informatif |
|---|---|---|
| G | Trajectoire avec mouvement secondaire, réserve, opérations sur des propriétés indépendantes, retour après démenti | Au 76, gauche contre abstention avec l’ancien cours. Exiger une enquête en plus de la sonde à chaque contrôle discriminant interrompt le trajet au 103. |
| M | Ancrage de deux parties du mobile hors du premier foyer, affectation de rôles à des signes, cycle orienté par un changement | Rechercher sans réancrer laisse 2/7. Sans le cycle, 3/7. Les règles de composition directe retrouvent la trajectoire, donc la forme du graphe de méthodes ne suffit pas à expliquer le gain. |
| R | Écart entre résultat espéré et constaté, portée d’un mouvement, conservation d’une forme à orientation près | Sans mise à jour du mouvement, 2/7. Distance fixe, 3/7. Sans maintien de la classe de formes déjà trouvée, 4/7. |

La récupération au-delà du premier foyer est une extension de code commune. Le témoin sans leçon et celui qui ignore le raccordement n’obtiennent aucun crédit de plus que U851b. L’élève privé du droit de choisir paie les projections et reste à 119. Avec le cours précédent, l’extension du foyer porte la suite de 66 à 75 gestes sur LS20 sans crédit de plus. Le redémarrage reproduit les preuves, sans conserver de connaissance apprise entre parties. La conversion hors ligne est déclarée et ses coûts figurent dans le protocole.

## Conservation et coût

Même suite sur SS02 (8 niveaux, 502 gestes), SS10 (3, 211), SS07 (8, 567), MEMO (2, 25), LOGI (2, 15), LS19 (1, 37), HOLE et CATL (0, 2 chacun). Les deux leçons ajoutées ne produisent pas d’avantage sur ces témoins. La lecture tardive conserve le résultat sur LS20 mais fait perdre les six niveaux de CATR. Imaginer un mouvement secondaire avant sa première mesure économise six gestes sur le quatrième niveau de LS20, au risque d’un déplacement injustifié. Cette variante reste à confronter à une marque sans effet.

La condition active donne 259 écarts examinés, 219 consultations, 184 usages dont 164 reprises et dix crédits. Au cours des consultations, le temps instrumenté de l’extension avant émission a une médiane de 0,29 ms et un p95 de 4,48 ms. Le troisième niveau requiert 44 commandes contre 42 pour H, le quatrième 51 contre 46, le cinquième 50 contre 55. Aucune supériorité générale. La dépense de recherche et les démentis successifs sont détaillés dans les fiches.

## Mesures sur 40 départs

Cinq séries appariées, 20802 gestes rejoués. Le précédent K isolé U851b est la référence des colonnes +, − et Identiques. L’égalité porte sur la trajectoire du jeu. Temps en ms, chargement médian du lecteur et durée de décision avant émission. Pic de mémoire en Kio. CPU cumulé des processus. Les exécutions concurrentes limitent la comparaison des durées. Les refus de dépense ne donnent aucun dépassement du plafond de 32 branches.

| Variante | Jeux | Niveaux | Gestes | + | − | Identiques | Nœuds | Transitions | Coupures | CPU | Chargement médian | Choix médian | p95 | max | Pic |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| empty | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11220483 | 3 | 141698 | 497.1 | 5.94 | 13.79 | 2184.5 | 320716 |
| active | 16 | 129 | 4274 | 10 | 0 | 38 | 466005 | 12301599 | 3 | 129545 | 439.7 | 4.91 | 12.50 | 1130.4 | 326932 |
| passive | 15 | 119 | 4080 | 0 | 0 | 39 | 458194 | 11304459 | 3 | 135561 | 468.4 | 5.16 | 13.35 | 1854.9 | 345036 |
| unlinked | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11222810 | 3 | 134837 | 490.5 | 4.91 | 12.34 | 2228.5 | 348952 |
| restart | 16 | 129 | 4274 | 10 | 0 | 38 | 466005 | 12301599 | 3 | 145421 | 545.3 | 5.34 | 13.40 | 1857.9 | 352300 |

| Source de développement | K sans leçon | K instruit | H conservé |
|---|---|---|---|
| 5 officiels locaux | 3 jeux, 21/33, 415 gestes | 3 jeux, 25/33, 571 gestes | 5 jeux, 33/33 |
| 35 créations | 12 jeux, 98/237, 3672 gestes | 13 jeux, 104/237, 3703 gestes | 35 jeux, 237/237 |

## Contrôles ciblés

5287 gestes rejoués sur six cas de développement. Les deltas de cette table se rapportent à l’élève instruit précédent. La colonne Formation agrège les compteurs de perception, de mobilisation et de construction enregistrés par l’extension avant décision. Les nœuds et les transitions couvrent le moteur entier. Les mesures n’impliquent aucun avantage sur le coût tant que les suites obtenues diffèrent.

| Variante | Niveaux | Gestes | + | − | Choix avec l’extension | Formation | Nœuds | Transitions | CPU ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| previous | 11 | 164 | 0 | 0 | 58 | 91670 | 1262 | 992177 | 9884 |
| material | 11 | 194 | 0 | 0 | 88 | 100772 | 2569 | 1057008 | 10199 |
| extended | 11 | 164 | 0 | 0 | 58 | 91940 | 1262 | 992447 | 10213 |
| joined | 14 | 309 | 3 | 0 | 184 | 147835 | 10012 | 1479078 | 11635 |
| oldview | 11 | 155 | 0 | 0 | 58 | 84635 | 1144 | 978882 | 9104 |
| watch | 11 | 155 | 0 | 0 | 58 | 84635 | 1144 | 981414 | 10088 |
| unlimited | 14 | 309 | 3 | 0 | 184 | 147835 | 10012 | 1474735 | 11621 |
| single | 12 | 199 | 1 | 0 | 91 | 100767 | 2337 | 1073007 | 10792 |
| anonymous | 11 | 164 | 0 | 0 | 58 | 93401 | 1923 | 1017963 | 9229 |
| undirected | 12 | 216 | 1 | 0 | 105 | 113020 | 4935 | 1195844 | 11119 |
| unmeasured | 10 | 128 | 0 | 1 | 36 | 80745 | 1010 | 935415 | 9745 |
| composite | 11 | 164 | 0 | 0 | 58 | 92951 | 1609 | 1005548 | 9917 |
| unchanged | 11 | 194 | 0 | 0 | 88 | 101132 | 2569 | 1057368 | 10353 |
| orthogonal | 13 | 282 | 2 | 0 | 168 | 142353 | 9833 | 1435691 | 12277 |
| constant | 12 | 221 | 1 | 0 | 110 | 117616 | 9017 | 1343898 | 11104 |
| optimistic | 14 | 303 | 3 | 0 | 186 | 145779 | 8370 | 1417462 | 11338 |
| indivisible | 11 | 164 | 0 | 0 | 58 | 89721 | 1262 | 989980 | 10213 |
| fullcost | 11 | 191 | 0 | 0 | 85 | 99107 | 2307 | 1043325 | 10698 |
| direct | 14 | 309 | 3 | 0 | 184 | 126138 | 10012 | 1457381 | 11730 |
| reverse | 14 | 309 | 3 | 0 | 184 | 147835 | 10012 | 1479078 | 12135 |
| flat | 14 | 309 | 3 | 0 | 184 | 150727 | 10012 | 1481970 | 11776 |
| first | 4 | 122 | 0 | 7 | 0 | 30073 | 691 | 395587 | 8868 |
| frozen | 13 | 284 | 2 | 0 | 170 | 143141 | 9895 | 1446452 | 11668 |
| late | 8 | 278 | 3 | 6 | 151 | 98897 | 9904 | 940059 | 11088 |

## Reproduction et suite

Gel `7216ad64a0240e4054b4f84b7805cf36dbf96dcc`. Les [conditions du banc](../../scripts/unified/transmission/combined.mjs) restent réservées à l’examinateur. Les comparaisons et le tableau des niveaux sont recalculés par la commande suivante avec Node 24.

```powershell
node --max-old-space-size=6212 scripts/unified/transmission/combined-results.mjs
```

Le prochain obstacle est de raisonner avec plusieurs références, dont une déjà satisfaite, et de prévoir une rencontre avec une intervention qui change de place. Les verdicts de persistance doivent rester séparés des relances natives. Aucun changement de H, du défaut ou du jury.
