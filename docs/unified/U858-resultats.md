# U858b · Apprendre du geste d’un autre projet

[Protocole](U858-protocole.md) · [Fiche des six niveaux](distillation/LOGI.md) · [Registre HK](U850-distillation.md) · [40 départs](evidence/U858b-general.json.gz) · [Retraits](evidence/U858b-cases.json.gz) · [270 niveaux](evidence/U858b-levels.json.gz)

Le K instruit isolé obtient **18/40 et 135/270** en 4 453 gestes. Le témoin contemporain obtient **15/40 et 119/270** en 4 087 gestes, H conserve ses 40 jeux, 270 niveaux et 7 078 gestes. Les seize crédits ajoutés se répartissent sur CATR (+6), LS20 (+6) et LOGI (+4). Un jeu initialement sans crédit et deux partiels sont terminés. Les 119 crédits du témoin sont préservés et 37 trajectoires sont inchangées. Trois premiers blocages sont levés et treize niveaux supplémentaires deviennent accessibles. Le précédent élève U857b est dépassé d’un jeu et quatre crédits sur LOGI, sans autre changement de trajet. Il reste 22 niveaux ouverts sans crédit et 113 non atteints. Aucun nouveau verdict indépendant.

| Axe | Résultat de développement | Vérification et limite |
|---|---|---|
| G | À partir des seules images et commandes, un calcul d’ensembles projette de 8 à 64 réglages sur les six niveaux. Au 21, une suite de trois gestes doit satisfaire les trois récepteurs. Le crédit est obtenu au 23. | Au 26, huit possibilités restent ouvertes. La projection ne suffit pas à anticiper toutes les victoires. Faire porter le même besoin de discrimination sur des exemples visuels. |
| M | Six prévisions portent sur le geste effectif d’un autre projet. La première observation permet le choix du geste 2. Quatre niveaux de plus que si ces prévisions étaient coupées. | La lecture passive payante perturbe la consultation concurrente. Vérifier la réserve du calcul à la réception et le réemploi d’une preuve valide. |
| R | 93 couples d’extrémités incompatibles éliminés. Cinq révisions de réseau. L’hypothèse de contributions interchangeables peut être refusée en conservant les cas ordonnés. | Deux lectures intérieures entièrement vérifiées, trois démentis et des cas partiels. Aucun pixel de clôture reconstitué. Tester le remplacement de l’équivalence par une partition apprise. |

## Deux contenus, une interaction et une interférence

Les quatre essais conservent les mêmes calculateurs. « Ordonné » exige qu’un exemple soit vu dans cet ordre. « Échangeable » autorise le réemploi si le nombre d’entrées actives est le même, sous réserve d’absence de contre-exemple.

| Connexions | Contributions | LOGI | Gestes |
|---|---|---:|---:|
| Fixes | Ordonnées | 3/6 | 21 |
| Révisées | Ordonnées | 5/6 | 31 |
| Fixes | Échangeables | 3/6 | 21 |
| Révisées | Échangeables | 6/6 | 26 |

L’interaction vaut **+1 crédit**. Les cinq autres résultats ciblés ne changent pas dans ce croisement. La conversion du mécanisme fournit déjà un crédit avec les deux hypothèses restrictives, en plus des deux crédits du témoin. L’enseignement des relations révocables apporte les trois suivants dans cette comparaison. En gardant les mesures mais en ignorant la propagation pour choisir le réglage, K perd même le niveau 2. Sans connaissances du niveau précédent, quatre crédits restent possibles. Cette réutilisation est locale à la partie.

**Coût évitable.** Une affectation par ordre et compatibilité des couleurs, sans coût fin de trajet des fils, restitue les 26 commandes avec 252 283 transitions contre 338 486, soit 25,5 % de moins. Inverser la convention de départage donne 22 commandes. Les deux résultats restent au rapport sans sélection après essai. H termine en 16 gestes. Les 422 consultations de l’extension sur les 40 coûtent 271,71 ms ensemble, médiane 0,264 ms, p95 2,885 ms et maximum 37,117 ms. L’extension intervient dans 373 décisions.

**Régression du contrôle passif.** Au retour du deuxième clic de LOGI, l’ancien modèle dispose de onze branches avant la composition de sa preuve d’influence et en consomme huit. La même question ne dispose plus que de quatre branches en passif et cinq dans l’élève actif. Le calcul s’arrête pour protéger la suite. Le lecteur actif poursuit par un autre projet. En passif, la proposition restante n’a aucun droit et le troisième clic est refusé. LOGI passe de 2 à 0 pour ce bras. Le retrait du lien avant la construction des commandes retrouve les 40 parcours. L’écart actif contre passif surestime donc ici l’effet net sur le nombre de crédits. Le calcul du gain utilise l’élève contemporain sans cours. Les règles et plafonds de la comparaison restent inchangés.

## Origine et portée

Le cours générique et son implémentation sont **convertis explicitement**. Les regroupements, raccordements, mesures, lignes de contribution, prévisions et projets sont ceux de K. La version directe retrouve les choix avec les mêmes hypothèses, la représentation de la composition ne reçoit aucun gain propre à ce titre. Le travail ne prouve ni apprentissage durable après redémarrage, ni résultat en aveugle. Les redémarrages sans H restituent les 40 parcours de K instruit.

## Mesures sur 40 départs

Cinq séries appariées, 21147 gestes rejoués. Le précédent K isolé U851b est la référence des colonnes +, − et Identiques. L’égalité porte sur la trajectoire du jeu. Temps en ms, chargement médian du lecteur et durée de décision avant émission. Pic de mémoire en Kio. CPU cumulé des processus. Les exécutions concurrentes limitent la comparaison des durées. Les refus de dépense ne donnent aucun dépassement du plafond de 32 branches.

| Variante | Jeux | Niveaux | Gestes | + | − | Identiques | Nœuds | Transitions | Coupures | CPU | Chargement médian | Choix médian | p95 | max | Pic |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| empty | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11220483 | 3 | 135670 | 507.3 | 5.29 | 11.15 | 2823.3 | 351696 |
| active | 18 | 135 | 4453 | 16 | 0 | 37 | 472656 | 12978217 | 3 | 136104 | 461.0 | 5.29 | 11.43 | 1385.5 | 351436 |
| passive | 15 | 117 | 4067 | 0 | 2 | 38 | 458141 | 11317871 | 3 | 127810 | 471.8 | 4.94 | 11.67 | 2606.6 | 317772 |
| unlinked | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11335772 | 3 | 143364 | 498.2 | 5.99 | 12.06 | 2069.0 | 336012 |
| restart | 18 | 135 | 4453 | 16 | 0 | 37 | 472656 | 12978217 | 3 | 146326 | 544.4 | 5.40 | 11.76 | 2297.0 | 354372 |

| Source de développement | K sans leçon | K instruit | H conservé |
|---|---|---|---|
| 5 officiels locaux | 3 jeux, 21/33, 415 gestes | 4 jeux, 27/33, 739 gestes | 5 jeux, 33/33 |
| 35 créations | 12 jeux, 98/237, 3672 gestes | 14 jeux, 108/237, 3714 gestes | 35 jeux, 237/237 |

## Contrôles ciblés

8802 gestes rejoués sur six cas de développement. Les deltas de cette table se rapportent à l’élève instruit précédent. La colonne Formation agrège les compteurs de perception, de mobilisation et de construction enregistrés par l’extension avant décision. Les nœuds et les transitions couvrent le moteur entier. Les mesures n’impliquent aucun avantage sur le coût tant que les suites obtenues diffèrent.

| Variante | Niveaux | Gestes | + | − | Choix avec l’extension | Formation | Nœuds | Transitions | CPU ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| previous | 16 | 477 | 0 | 0 | 353 | 224824 | 15810 | 1837346 | 13948 |
| neither | 17 | 483 | 1 | 0 | 366 | 328738 | 16501 | 1984326 | 13166 |
| changing | 19 | 493 | 3 | 0 | 374 | 385297 | 16867 | 2145278 | 13810 |
| counted | 17 | 483 | 1 | 0 | 366 | 327917 | 16501 | 1983505 | 13369 |
| joined | 20 | 488 | 4 | 0 | 373 | 380728 | 16663 | 2104189 | 14291 |
| flat | 20 | 488 | 4 | 0 | 373 | 385900 | 16663 | 2109361 | 13025 |
| reverse | 20 | 488 | 4 | 0 | 373 | 380728 | 16663 | 2104189 | 12731 |
| direct | 20 | 488 | 4 | 0 | 373 | 339969 | 16663 | 2063430 | 12308 |
| blind | 15 | 476 | 0 | 1 | 363 | 270201 | 15909 | 1895626 | 12528 |
| cheap | 20 | 488 | 4 | 0 | 373 | 294525 | 16663 | 2017986 | 12635 |
| isolated | 16 | 477 | 0 | 0 | 353 | 288902 | 15866 | 1901727 | 12979 |
| single | 15 | 469 | 0 | 1 | 357 | 267628 | 15829 | 1868994 | 12837 |
| fresh | 18 | 487 | 2 | 0 | 369 | 349046 | 16546 | 2074728 | 12432 |
| certified | 18 | 489 | 2 | 0 | 371 | 351871 | 16674 | 2084524 | 13978 |
| tentative | 20 | 488 | 4 | 0 | 373 | 380728 | 16663 | 2104189 | 13510 |
| swap | 20 | 484 | 4 | 0 | 369 | 378134 | 16534 | 2069875 | 13525 |
| earlier | 16 | 477 | 0 | 0 | 353 | 288902 | 15866 | 1901727 | 13183 |
| first | 4 | 122 | 0 | 12 | 0 | 91309 | 691 | 456823 | 8091 |
| late | 14 | 457 | 4 | 6 | 340 | 331310 | 16555 | 1564690 | 12979 |

## Reproduction

Gel [2f008218b](https://github.com/yannick-fontan-1981/sra-playground/commit/2f008218b36f21fa1fea2c38bac74325e750afaf), 29 949 gestes vérifiés. [Bras](../../scripts/unified/transmission/relays.mjs) et [assertions de la comparaison](../../scripts/unified/transmission/relay-results.mjs) côté examinateur. Avec Node 24.

```powershell
node --max-old-space-size=6212 scripts/unified/transmission/relay-results.mjs
```

La suite porte d’abord sur la protection de la réception d’une observation d’autrui et sur la classification par exemple dans des représentations différentes. Aucune promotion. A+B seulement, aucune mémoire de C en natif. D, confirmations, H, U447z et site inchangés.
