# U788b · Le coût d'un passage possible et celui d'un passage impossible

[Gel avant tirage](https://github.com/yannick-fontan-1981/sra-playground/tree/2d4492254d8c89fa69ec550b26de85fc8ae3d723) · [Protocole](U788-protocole.md) · [Archive C](evidence/U788b-passage.json.gz) · [Fiche SS07](distillation/SS07.md) · [Mesures](../../scripts/unified/passage-results.mjs)

**Avec un petit budget, la décomposition résout un monde supplémentaire. Avec le budget ordinaire, la recherche libre résout les mêmes mondes.** Le principal effet mesuré est le calcul évité sur les configurations réalisables. Les prévisions, rôles et modes de contrôle sont ceux de [U788a](U788-protocole.md). Les connaissances du mouvement et de la liaison sont fournies avant l'essai. L'acquisition de ces lois n'est donc pas testée.

120 mondes, 240 vues corrélées, 3 840 essais et 45 236 gestes vérifiés. L'examinateur indépendant atteste une solution dans l'horizon de 48 gestes pour 84 mondes. Les 36 autres ont épuisé l'espace accessible dans cet horizon, sans coupure d'examen. Aucune projection rejouée n'a divergé. Chaque paire de vues partage le même verdict de résolution dans chacun des bras. Une abstention du lecteur reste distincte d'une preuve d'impossibilité.

| Groupe de 20 | Réalisables | Mouvement du moyen nécessaire | Composé réduit | Libre réduit | Composé ordinaire | Libre ordinaire | Développements composés ordinaires | Développements libres ordinaires |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| displace | 18 | 18 | 18 | 18 | 18 | 18 | 996 | 1657 |
| fill | 18 | 18 | 18 | 17 | 18 | 18 | 4668 | 47676 |
| hold | 12 | 12 | 12 | 12 | 12 | 12 | 16797 | 15348 |
| stationary | 16 | 0 | 16 | 16 | 16 | 16 | 674 | 674 |
| detour | 20 | 20 | 20 | 20 | 20 | 20 | 688 | 1413 |
| pinned | 0 | 0 | 0 | 0 | 0 | 0 | 4344 | 2287 |

La nécessité du déplacement se mesure en l'interdisant physiquement dans l'examinateur. Le retrait de l'inversion dans le calcul laisse au chercheur libre la possibilité de trouver le même geste. Les 68 bases où il faut déplacer le moyen ne constituent donc pas 68 gains de la méthode.

## Première différence causale

Base d'indice 28 dans l'archive, groupe `fill`. Le seul contact de commande est de l'autre côté du passage. Une charge et un intervalle trop long pour marcher conduisent le lecteur à chercher une opération qui porte plus loin. À partir des relations perçues, il déduit qu'un déplacement de trois cases du moyen permettrait une action à distance de six cases. Le contact inaccessible et la possibilité de transformer du sol induisent une obligation locale. Après 14 gestes pour l'établir, 8 pour placer le moyen et 10 pour terminer, le trajet de 32 gestes atteint la borne indépendante.

Au plafond réduit, le premier geste est un déplacement vers le haut dans la présentation canonique. La recherche libre épuise ses 2 400 développements sans proposer de geste. L'inversion sans phase préalable de maintien produit le même projet en 300 développements. Avec cette phase, il en faut 48. Retirer le seul calcul de maintien n'empêche donc pas la victoire. Sur toutes les bases, l'interaction de score vaut zéro et aucune victoire ne requiert l'ensemble des deux liaisons. Les deux retraits restent compatibles avec le mécanisme causal établi dans le cas natif plus complexe de SS07.

## Où la décomposition coûte trop

- Au plafond ordinaire, sur les 168 vues atteignables, 5 512 développements contre 50 670. Sur les 72 autres, **22 655 contre 18 385**. Cela donne 28 167 contre 69 055 au total, soit 59,2 % de moins. Les arêtes ne diminuent que de 865 897 à 831 341. Les 42 gestes économisés concernent les trajectoires, pas le calcul de recherche.
- Moyen immobilisé, 4 344 développements contre 2 287. Une position géométrique utile peut être impossible à réaliser. La tentative spécialisée s'ajoute alors à la recherche de repli. Vérifier en amont si une opération disponible peut modifier le porteur avec la place et le contrôle nécessaires. Si une autre opération peut faire le travail, elle doit encore pouvoir être proposée.
- Pour un contact commandant deux unités de passage, le total de la strate `hold` est plus coûteux avec décomposition. Vérifier le besoin de conserver la fonction même lorsque son support peut changer.
- Le calcul direct utilisant les mêmes déductions reproduit toutes les commandes et prévisions. Sur les 240 vues à chaque budget, retirer le maintien change 19 parcours au plafond réduit et 18 au plafond ordinaire. Aucun crédit n'en dépend dans cette série. Désactiver la réflexion physique laisse zéro succès.

## Coûts par 240 présentations

Temps en millisecondes, CPU de chaque processus, mémoire maximale en Mio. Les temps incluent l'inférence du besoin et du trajet, sans la génération ni l'examen indépendant. Les coûts de démarrage et les durées des processus sont aussi dans l'archive. Une exécution sous charge ne suffit pas à conclure sur la vitesse générale.

| Budget | Bras | Paires | Vues | Gestes | Développements | Arêtes | Recherches | Branches max | Médiane | p95 | Max | CPU | Pic |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tight | composed | 84 | 168 | 3224 | 29714 | 839106 | 493 | 7 | 2.11 | 13.36 | 66.13 | 1921 | 126 |
| tight | fixed | 83 | 166 | 3208 | 68046 | 969028 | 240 | 6 | 2.20 | 43.48 | 68.38 | 2889 | 164 |
| tight | released | 84 | 168 | 3204 | 39141 | 886241 | 424 | 7 | 1.90 | 17.93 | 61.06 | 2046 | 128 |
| tight | both | 83 | 166 | 3208 | 68046 | 969028 | 240 | 6 | 2.13 | 42.53 | 58.76 | 2468 | 164 |
| tight | shadow | 83 | 166 | 3208 | 76849 | 1112068 | 655 | 8 | 2.49 | 38.92 | 59.00 | 2436 | 164 |
| tight | prior | 83 | 166 | 3208 | 68046 | 860066 | 240 | 6 | 2.14 | 41.74 | 73.36 | 2593 | 164 |
| tight | walking | 0 | 0 | 0 | 206940 | 1315656 | 240 | 5 | 5.81 | 48.57 | 66.41 | 4936 | 236 |
| tight | direct | 84 | 168 | 3224 | 29714 | 839106 | 493 | 7 | 1.91 | 15.85 | 72.80 | 1859 | 123 |
| ordinary | composed | 84 | 168 | 3230 | 28167 | 831341 | 494 | 7 | 1.87 | 14.29 | 65.66 | 1780 | 126 |
| ordinary | fixed | 84 | 168 | 3272 | 69055 | 974859 | 240 | 6 | 2.12 | 37.49 | 75.49 | 2718 | 163 |
| ordinary | released | 84 | 168 | 3204 | 41396 | 897392 | 424 | 7 | 2.11 | 20.97 | 94.65 | 2249 | 127 |
| ordinary | both | 84 | 168 | 3272 | 69055 | 974859 | 240 | 6 | 2.27 | 36.47 | 92.57 | 2734 | 163 |
| ordinary | shadow | 84 | 168 | 3272 | 78574 | 1121766 | 657 | 8 | 2.80 | 44.87 | 73.46 | 2858 | 164 |
| ordinary | prior | 84 | 168 | 3272 | 69055 | 865897 | 240 | 6 | 1.76 | 35.51 | 75.41 | 2327 | 162 |
| ordinary | walking | 0 | 0 | 0 | 859890 | 3930100 | 240 | 5 | 6.15 | 327.20 | 1078.96 | 16781 | 369 |
| ordinary | direct | 84 | 168 | 3230 | 28167 | 831341 | 494 | 7 | 1.84 | 13.01 | 66.59 | 1640 | 122 |

La série a duré 45,06 s avant vérification. Les six tests contrôlent séparément les actions, les refus et la comparaison des bras. Aucun transfert de données natives vers C, aucune incorporation au défaut. Le résultat porte sur une relation conçue puis éprouvée sur d'autres géométries. La prochaine épreuve devra distinguer une proposition de moyen de la preuve qu'un déplacement peut la réaliser, puis vérifier le transfert de cette condition à une autre opération.

```sh
node scripts/unified/passage-trials.mjs docs/unified/evidence/U788b-passage.json.gz
node scripts/unified/passage-results.mjs
node --test tests/unified/common-passage.test.mjs tests/unified/common-passage-results.test.mjs
```