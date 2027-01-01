# U767 · Quand une connaissance empêche même d'essayer

[Protocole antérieur au tirage](U767-protocole.md) · [Fiche DIM6](distillation/DIM6.md) · [Archive](evidence/U767b-challenge.json.gz) · [Contrôle](../../scripts/unified/challenge-verdict.mjs)

**211 réussites sur les deux apparences contre 198 pour le parent U765.** Les treize gains se concentrent sur deux des 72 nouvelles bases de redistribution. Aucun recul face à ce parent. Une variante qui ignore la possibilité d'un titulaire irremplaçable atteint toutefois 214. La prise en compte de cette règle évite une erreur et fait dépasser le budget sur une autre base. Cette nouvelle contre-épreuve C valide partiellement la méthode de comparaison. Elle ne mesure aucune victoire native.

## Comptes et limites

Un cas est un couple base et lois. Les deux présentations, les lois d'une même base et les différents budgets ne sont pas des répétitions indépendantes. Le plafond individuel est calculé en connaissant la loi. Le plafond public autorise un choix différent après un retour discriminant, jamais avant. Il porte sur le score d'une politique et ne garantit pas qu'un calcul limité à 32 branches y parvienne. Les deux plafonds sont calculés par l'examinateur. Le moteur n'y a pas accès.

| Structure | Bases | Cas | Physiquement réalisables | Plafond public | Vue 1 | Vue 2 | Sur les deux | U765 sur les deux |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Deux passages, 3 gestes | 12 | 108 | 60 | 36 | 36 | 36 | 26 | 26 |
| Deux passages, 4 gestes | 12 | 108 | 60 | 60 | 60 | 60 | 60 | 60 |
| Cycles longs | 24 | 180 | 43 | 42 | 42 | 42 | 42 | 42 |
| Opérations mixtes | 24 | 180 | 90 | 90 | 83 | 83 | 83 | 70 |
| Total | 72 | 576 | 253 | 228 | 221 | 221 | 211 | 198 |

Les 72 topologies canoniques diffèrent entre elles et de celles de U765, même après permutation des places et des gestes. Les 24 premiers problèmes reprennent la structure à deux passages d'un exemple de développement, avec deux sites auxiliaires et des opérations supplémentaires. Le langage des images et la physique restent fournis. Les dix bases sans solution sont conservées. Le modèle réussit toutes les lois individuellement réalisables sur 48 des 62 bases non vides et atteint le plafond public sur les deux vues sur 56 de ces 62 bases.

**Décomposer l'écart de 42 au plafond physique.** Vingt-cinq succès sont incompatibles entre eux avant retour, sept sont perdus au plafond de calcul, dix autres dépendent du dessin. Sur les douze passages courts, la première commande doit engager l'un des deux sites protégés. Avec trois gestes, trois lois sur cinq peuvent être servies par le même choix. Le modèle atteint cette borne à chaque vue. Sur cinq bases, le site choisi diffère entre les deux vues et une seule loi reste satisfaite dans les deux. Dans un de ces cinq cas, une permutation des sites et des couleurs échange les deux passages tout en préservant le problème. Dans les quatre autres, ils ont des voisinages structurellement distincts. Cela justifie d'essayer une comparaison invariante en cas d'égalité sans promettre qu'elle révélera la loi cachée. Avec quatre gestes, les douze bases permettent d'essayer une autre voie après refus. Ce sont deux strates issues du tirage, pas une intervention sur le délai d'une même base.

## Attribution

- Mixte 11, première vue. Les neuf hypothèses admettent une suite de trois gestes. Deux sont vérifiées en commun. Le premier clic en (23, 45) coûte 16 branches, puis l'exécution se termine en trois gestes. U765 et l'examen des seules extrémités s'arrêtent au plafond avant d'agir. Neuf gains appariés.
- Mixte 10. Les identités initiale et finale excluent cinq obligations personnelles dans la projection. Les 26 branches restantes suffisent à la comparaison conditionnelle. Clic en (8, 29), quatre gestes sur le premier cas. Chacun des deux ajouts suffit pour les quatre gains appariés de cette base. Leur interaction vaut 211 − 202 − 211 + 198 = −4. Le recouvrement explique ce résultat. Aucun couple gagné uniquement avec les deux.
- Mixte 13. Sept des neuf lois sont réalisables et compatibles par une politique conditionnelle, sans suite unique validée par le modèle. Il reste 21 branches pour une comparaison qui en demande 35 ou 28 selon l'apparence. Les 18 exécutions s'arrêtent avant le premier geste. En supprimant la condition personnelle, quatre couples sont gagnés. Cela explique les huit pertes face à cette variante. Le refus de calcul est distinct d'un retour contraire du monde.
- Mixte 16, condition personnelle, deuxième apparence. Sans cette condition, le clic en (27, 6) est refusé. Les deux hypothèses restantes sont contredites et le modèle s'arrête. Avec la condition, le clic en (47, 6) permet de terminer en quatre gestes. L'autre vue est réussie dans les deux versions. Compte net face à la variante, un crédit gagné et huit perdus.

Le retrait de la révision perd un couple, celui de la reprojection ne coûte ici aucun succès. La validation passive reste à 202 et modifie le coût des parcours. Le calcul direct et la permutation reproduisent les choix. Sur cette série, vérifier les suites déjà connues suffit pour le score. L'avantage du calcul enrichi ne s'étend pas à chacune de ses parties.

## Vingt comparaisons à budgets égaux

23 040 épisodes, 46 213 commandes vérifiées en rejeu. Les changements de trajet incluent les abstentions. Les colonnes + et − comptent ce que le modèle complet gagne et perd face à chaque ligne sur les couples réussis dans les deux vues. Les colonnes de famille utilisent les plafonds publics.

| Condition | Crédits /1 152 | Deux /228 | Bases /62 | Passage /96 | Cycles /42 | Mixtes /90 | Trajets différents | + | − | Gestes | Refus | Silence |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Calcul complet | 442 | 211 | 48 | 86 | 42 | 83 | 0 | 0 | 0 | 2229 | 711 | 174 |
| U765 | 416 | 198 | 46 | 86 | 42 | 70 | 253 | 13 | 0 | 2397 | 864 | 210 |
| Extrémités seules | 424 | 202 | 47 | 86 | 42 | 74 | 253 | 9 | 0 | 2468 | 889 | 192 |
| Suite commune seule avec réserve | 442 | 211 | 48 | 86 | 42 | 83 | 3 | 0 | 0 | 2226 | 708 | 174 |
| Sans reprojection | 442 | 211 | 48 | 86 | 42 | 83 | 51 | 0 | 0 | 2261 | 723 | 174 |
| Vérification passive | 424 | 202 | 47 | 86 | 42 | 74 | 262 | 9 | 0 | 2482 | 901 | 192 |
| Direct | 442 | 211 | 48 | 86 | 42 | 83 | 0 | 0 | 0 | 2229 | 711 | 174 |
| Permutation des entrées | 442 | 211 | 48 | 86 | 42 | 83 | 0 | 0 | 0 | 2229 | 711 | 174 |
| Suite individuelle | 431 | 197 | 34 | 74 | 39 | 84 | 289 | 16 | 2 | 2330 | 794 | 156 |
| Point seul | 398 | 173 | 27 | 60 | 34 | 79 | 421 | 39 | 1 | 2569 | 1073 | 156 |
| Première suite validée | 386 | 169 | 35 | 47 | 39 | 83 | 217 | 42 | 0 | 2087 | 654 | 174 |
| Information prioritaire | 442 | 211 | 48 | 86 | 42 | 83 | 0 | 0 | 0 | 2229 | 711 | 174 |
| Identité facultative | 449 | 214 | 47 | 86 | 42 | 86 | 24 | 1 | 4 | 2275 | 719 | 156 |
| Sans contraposition | 441 | 210 | 47 | 86 | 41 | 83 | 183 | 1 | 0 | 2636 | 1007 | 174 |
| Sans cache | 442 | 211 | 48 | 86 | 42 | 83 | 0 | 0 | 0 | 2229 | 711 | 174 |
| Individuel et extrémités | 431 | 197 | 34 | 74 | 39 | 84 | 289 | 16 | 2 | 2330 | 794 | 156 |
| Sans réserve | 432 | 206 | 47 | 81 | 42 | 83 | 21 | 5 | 0 | 2174 | 688 | 192 |
| Suite commune sans réserve ni extrémités | 442 | 211 | 48 | 86 | 42 | 83 | 3 | 0 | 0 | 2226 | 708 | 174 |
| Sans révision | 441 | 210 | 47 | 86 | 41 | 83 | 183 | 1 | 0 | 2636 | 1007 | 174 |
| Durée uniforme | 392 | 171 | 31 | 48 | 36 | 87 | 276 | 44 | 4 | 1971 | 604 | 156 |

Les variations de score par base comparent le nombre de couples réussis sous les deux présentations. « Départ » compte les exécutions dont le trajet diffère dès le premier choix.

| Condition | Vue 1 | Vue 2 | Crédits + | Crédits − | Bases + | Bases − | Départ |
|---|---:|---:|---:|---:|---:|---:|---:|
| Calcul complet | 221 | 221 | 0 | 0 | 0 | 0 | 0 |
| U765 | 208 | 208 | 26 | 0 | 2 | 0 | 216 |
| Extrémités seules | 212 | 212 | 18 | 0 | 1 | 0 | 198 |
| Suite commune seule avec réserve | 221 | 221 | 0 | 0 | 0 | 0 | 0 |
| Sans reprojection | 221 | 221 | 0 | 0 | 0 | 0 | 48 |
| Vérification passive | 212 | 212 | 18 | 0 | 1 | 0 | 198 |
| Direct | 221 | 221 | 0 | 0 | 0 | 0 | 0 |
| Permutation des entrées | 221 | 221 | 0 | 0 | 0 | 0 | 0 |
| Suite individuelle | 216 | 215 | 18 | 7 | 14 | 1 | 264 |
| Point seul | 198 | 200 | 50 | 6 | 21 | 1 | 264 |
| Première suite validée | 196 | 190 | 56 | 0 | 13 | 0 | 171 |
| Information prioritaire | 221 | 221 | 0 | 0 | 0 | 0 | 0 |
| Identité facultative | 225 | 224 | 1 | 8 | 1 | 1 | 21 |
| Sans contraposition | 221 | 220 | 1 | 0 | 1 | 0 | 0 |
| Sans cache | 221 | 221 | 0 | 0 | 0 | 0 | 0 |
| Individuel et extrémités | 216 | 215 | 18 | 7 | 14 | 1 | 264 |
| Sans réserve | 216 | 216 | 10 | 0 | 1 | 0 | 18 |
| Suite commune sans réserve ni extrémités | 221 | 221 | 0 | 0 | 0 | 0 | 0 |
| Sans révision | 221 | 220 | 1 | 0 | 1 | 0 | 0 |
| Durée uniforme | 196 | 196 | 58 | 8 | 17 | 1 | 180 |

Le modèle a deux formes de l'atlas dans ses justifications, contraposition et optimisation lexicographique. 1 787 lectures après 2 229 gestes, 442 crédits sans lecture de retour, 1 204 réductions de domaines et 1 622 décisions employant une preuve commune. Les 692 arrêts sans suite, les 18 coupures et les 442 crédits sont conservés. Les 355 couples aux suites physiques identiques comprennent des doubles abstentions.

| Condition | États | Recherches | Arêtes | Branches | Max. | Coupures | CPU pilote | CPU processus | Méd. | p95 | Max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Calcul complet | 2540896 | 1675 | 22097089 | 26633 | 32 | 18 | 38,96 | 40,84 | 6,37 | 33,30 | 85,75 | 365 |
| U765 | 2744708 | 2010 | 23593737 | 31632 | 32 | 54 | 44,10 | 46,16 | 7,29 | 35,11 | 88,01 | 358 |
| Extrémités seules | 2615024 | 1852 | 22643446 | 31147 | 32 | 36 | 42,05 | 43,97 | 6,94 | 32,73 | 92,17 | 362 |
| Suite commune seule avec réserve | 2632754 | 1860 | 22757781 | 27148 | 32 | 18 | 40,97 | 42,81 | 6,50 | 34,50 | 91,91 | 366 |
| Sans reprojection | 2549934 | 1686 | 22142081 | 26959 | 32 | 18 | 37,93 | 39,55 | 6,00 | 30,22 | 96,16 | 365 |
| Vérification passive | 2741780 | 1868 | 24043234 | 35183 | 32 | 36 | 42,44 | 44,17 | 7,16 | 30,68 | 97,30 | 365 |
| Direct | 2540896 | 1675 | 22097089 | 26633 | 32 | 18 | 35,85 | 37,25 | 5,84 | 29,95 | 70,21 | 351 |
| Permutation des entrées | 2540896 | 1675 | 22097089 | 26633 | 32 | 18 | 39,17 | 40,47 | 6,16 | 30,73 | 95,30 | 362 |
| Suite individuelle | 2557208 | 1946 | 21403539 | 18223 | 12 | 0 | 34,77 | 36,28 | 5,07 | 28,06 | 86,54 | 359 |
| Point seul | 1332600 | 2223 | 11639722 | 10643 | 10 | 0 | 21,88 | 23,13 | 5,20 | 12,10 | 73,61 | 355 |
| Première suite validée | 2460982 | 1620 | 21302607 | 25738 | 32 | 18 | 36,02 | 37,28 | 6,11 | 29,59 | 87,94 | 363 |
| Information prioritaire | 2540896 | 1675 | 22097089 | 26633 | 32 | 18 | 36,78 | 38,56 | 5,91 | 29,87 | 93,36 | 362 |
| Identité facultative | 2229360 | 1576 | 18908561 | 18848 | 24 | 0 | 32,22 | 33,44 | 4,98 | 26,44 | 83,94 | 354 |
| Sans contraposition | 3908471 | 2276 | 32847165 | 33373 | 32 | 18 | 53,26 | 55,23 | 12,02 | 29,46 | 90,47 | 362 |
| Sans cache | 4273920 | 2751 | 35809813 | 30773 | 32 | 18 | 48,81 | 50,27 | 15,12 | 30,09 | 96,67 | 358 |
| Individuel et extrémités | 2411703 | 1755 | 20272460 | 17371 | 13 | 0 | 34,99 | 36,30 | 5,31 | 26,80 | 83,46 | 361 |
| Sans réserve | 2501890 | 1652 | 21596232 | 26075 | 32 | 36 | 37,12 | 38,84 | 6,10 | 30,37 | 111,52 | 365 |
| Suite commune sans réserve ni extrémités | 2632754 | 1860 | 22661349 | 27211 | 32 | 18 | 38,25 | 40,02 | 6,40 | 33,14 | 130,90 | 359 |
| Sans révision | 3908471 | 2276 | 32847165 | 33373 | 32 | 18 | 50,80 | 52,67 | 11,61 | 29,08 | 123,18 | 364 |
| Durée uniforme | 1031234 | 1560 | 9262998 | 16430 | 18 | 0 | 20,37 | 21,33 | 3,93 | 16,33 | 105,63 | 359 |

CPU en secondes, latences par décision instrumentée en millisecondes. Les processus partagent la machine. Une seule série chronométrée, sans inférence de rapidité générale. Les coûts de génération et d'examen sont séparés.

## Reproduction

Génération unique sur copie propre du gel `8b608e0075e5a531bf4b601fa065ad93cbc36f81`, Node 24.22.1. Les 125 modules désignés sont identiques à U766a. Les contrôles sans argument utilisent l'archive et recalculent les bornes. Ne pas écraser le tirage.

```sh
node scripts/unified/challenge-verdict.mjs
node --test tests/unified/common-challenge-verdict.test.mjs
```

Les cas sont désormais exposés. Suite proposée, comparer des obligations par les effets qui changent effectivement un prochain choix et ramener le coût du choix sous le plafond sans renoncer aux lois plus contraignantes. Une mesure de stabilité doit rester séparée du score absolu. Aucun apprentissage persistant démontré, aucun changement du pilote ordinaire.
