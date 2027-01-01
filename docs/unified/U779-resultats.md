# U779b · Deux gains indépendants, deux contrôles à égalité

[Code gelé fda92bfd1](https://github.com/yannick-fontan-1981/sra-playground/tree/fda92bfd19eacfad38881b23469376cb95051189) · [Protocole](U779-protocole.md) · [Archive des 520 exécutions](evidence/U779b-native.json.gz) · [SS07](distillation/SS07.md)

K isolé obtient 8/40 et 64/270 sans perte contre U778 ni modification des parcours achevés. Treize conditions, 17 717 gestes contrôlés en rejeu natif. Les gains proviennent de deux cas déjà étudiés dans A. B reste à 46/190. Pas de nouvelle victoire complète, de transfert indépendant ni de modification de H, du relais ou du jury.

| Situation | K précédent | Comparaison seule | Lecture seule | Ensemble | Interaction |
|---|---:|---:|---:|---:|---:|
| SS05 | 0 | 2 | 0 | 2 | 0 |
| SS07 | 2 | 2 | 4 | 4 | 0 |
| A+B | 60 | 62 | 62 | 64 | 0 |

**SS05.** Deux propositions dès la première image. Les deux prévoient une mesure discriminante dès le premier geste. Une suite de 26 gestes laisse davantage de temps pour en tenir compte que l’expérience en deux gestes. Le choix passe du bas au haut. L’objet déplacé dégage un récepteur au geste 4, reliant la marque 265 à 188. La charge passe sur l’appui suivant. Le modèle ne prévoyait pas cette révélation et ne fait pas passer le porteur sur 265 à ce moment. Corriger ainsi la mention de contact dans [U778](U778-resultats.md). En conservant le coût et en retirant le droit de présenter le projet concurrent, les deux crédits disparaissent. Le témoin visant toujours directement le but les obtient aussi, mais perd les quatre de SS07. Retirer le calcul d’une double satisfaction ne change aucun geste. Sur sept tentatives de confrontation, deux ont donné deux commandes distinctes, sur SS05 et SS09. Aucune n’a fourni la preuve anticipée d’un double usage. SS09 dépense onze gestes supplémentaires au même score.

**SS07.** L’ancien capteur réinterprétait comme une fermeture le masque porté par une image projetée. K garde la prévision d’ouverture sans traiter cette couleur comme une preuve. Au geste 124, K reprend les 16 gestes restants du plan. L’ancien calcul l’abandonne et compose une autre suite. Au geste 128, après cinq lectures masquées, la porte apparaît ouverte. La première divergence physique est au geste 129, échange au lieu d’un déplacement vers le bas. Au geste 135, une seconde lecture après quatre masques donne la même confirmation. L’accès est franchi et le quatrième niveau devient accessible et résolu. Retirer la lecture différée tout en préservant l’estimation provisoire donne les mêmes gestes. Conserver la première lecture erronée et ne corriger qu’au retour s’avère trop tardif. Relire systématiquement chaque porte sur ces scènes donne aussi 4/8 avec un geste de plus. Le bras systématique enregistre 286 lectures sur six jeux, le bras ciblé neuf suspensions et deux contrôles au retour sur un jeu. Ces volumes ne constituent pas une mesure d’accélération.

| Départ | Niv. | Gestes | Occasions | Recherches | Développements | Transitions | Suites reprises | Confirmés | Démentis | Non mesurés | Autre issue prévue | Arrêt |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| SS02 | 2 | 51 | 52 | 5 | 67389 | 287590 | 47 | 47 | 2 | 2 | 2 | development-budget |
| SS03 | 0 | 16 | 17 | 2 | 59924 | 244568 | 15 | 15 | 1 | 0 | 1 | surface-budget |
| SS04 | 2 | 90 | 91 | 4 | 75268 | 323388 | 87 | 87 | 1 | 2 | 1 | development-budget |
| SS05 | 2 | 99 | 100 | 7 | 3341 | 19391 | 94 | 94 | 3 | 2 | 3 | abstention |
| SS06 | 0 | 0 | 1 | 1 | 47059 | 282401 | 0 | 0 | 0 | 0 | 0 | surface-budget |
| SS07 | 4 | 214 | 215 | 7 | 79504 | 526161 | 209 | 209 | 1 | 4 | 0 | surface-budget |
| SS08 | 1 | 55 | 56 | 3 | 41959 | 214975 | 52 | 53 | 1 | 1 | 1 | surface-budget |
| SS09 | 1 | 58 | 59 | 4 | 41508 | 347522 | 56 | 56 | 1 | 1 | 1 | surface-budget |
| SS10 | 0 | 5 | 6 | 8 | 25041 | 170819 | 1 | 1 | 4 | 0 | 1 | search-budget |
| SS18 | 0 | 4 | 5 | 3 | 44117 | 265740 | 2 | 2 | 2 | 0 | 2 | surface-budget |

Les 592 gestes de mobilité incluent 563 reprises vérifiées. Sur les 580 retours mesurables, 564 prévisions retenues concordent. Parmi les seize démentis, douze étaient couverts par une autre possibilité du capteur. Les crédits ne sont jamais comptés comme des confirmations de position.

## Comparaison complète

Le calcul direct reproduit les décisions et les révisions à consultations près. La permutation garde les mêmes gestes. Une trajectoire diffère sur SS10 sans crédit. Coût CPU de la première exécution avec environnement, médiane et p95 des décisions hors archivage, mémoire maximale des processus incluant les contrôles. Le plan des 520 parcours a duré 254 secondes sur quatre processus. Les coûts des témoins correspondent à cette série uniquement.

| Bras | Niv. A | Niv. B | Jeux | Niv. | Gestes | Départs actifs | Max branches | Recherches | Développements | Arêtes débitées | CPU ms | Médiane ms | p95 ms | Max ms | Processus Kio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 18 | 46 | 8 | 64 | 1444 | 17 | 29 | 145 | 510905 | 6553697 | 37341 | 5.702 | 13.16 | 1702.831 | 930508 |
| prior | 14 | 46 | 8 | 60 | 1259 | 17 | 29 | 144 | 475247 | 5822813 | 32236 | 5.04 | 12.154 | 1432.415 | 928928 |
| paired | 16 | 46 | 8 | 62 | 1363 | 17 | 29 | 147 | 466073 | 6080177 | 35330 | 5.577 | 14.109 | 1478.983 | 921664 |
| window | 16 | 46 | 8 | 62 | 1340 | 17 | 29 | 142 | 520061 | 6294563 | 34984 | 5.411 | 12.418 | 1649.771 | 1020392 |
| direct | 18 | 46 | 8 | 64 | 1444 | 17 | 29 | 145 | 510905 | 6553697 | 35812 | 5.356 | 12.862 | 1434.068 | 930508 |
| permuted | 18 | 46 | 8 | 64 | 1444 | 17 | 29 | 145 | 510905 | 6553697 | 36669 | 5.921 | 13.226 | 1641.958 | 928928 |
| first | 16 | 35 | 6 | 51 | 1166 | 17 | 29 | 130 | 546740 | 6243826 | 34999 | 5.946 | 13.134 | 1391.129 | 921664 |
| denied | 16 | 46 | 8 | 62 | 1336 | 17 | 29 | 145 | 547864 | 6507038 | 36747 | 5.333 | 12.447 | 1779.891 | 1020392 |
| separate | 18 | 46 | 8 | 64 | 1444 | 17 | 29 | 145 | 510907 | 6553032 | 37534 | 5.496 | 13.662 | 1635.163 | 972780 |
| reread | 18 | 46 | 8 | 64 | 1445 | 17 | 29 | 150 | 511224 | 6594400 | 36502 | 5.587 | 12.591 | 1630.219 | 930508 |
| delayed | 16 | 46 | 8 | 62 | 1363 | 17 | 29 | 147 | 466073 | 6089927 | 33348 | 5.198 | 12.486 | 1358.026 | 921664 |
| forecast | 18 | 46 | 8 | 64 | 1444 | 17 | 29 | 145 | 510905 | 6553697 | 37450 | 5.967 | 13.209 | 1584.945 | 1020392 |
| target | 14 | 46 | 8 | 60 | 1225 | 15 | 29 | 130 | 491406 | 5816410 | 32998 | 4.992 | 13.651 | 1502.359 | 980464 |

328 tests communs puis trois tests ciblés des preuves. Les quarante témoins `prior` reproduisent les événements de U778 à l’identique. Un coût de première décision peut encore dépasser une seconde. Éprouver ensuite la réutilisation d’une loi locale après crédit, l’abstention en cas de confusion et le prix du maintien de plusieurs porteurs.

```sh
node --max-old-space-size=5300 scripts/unified/surface-oversight-verdict.mjs
node --test tests/unified/common-oversight-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```
