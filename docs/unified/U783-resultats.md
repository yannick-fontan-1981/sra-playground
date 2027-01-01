# U783b · Prévoir un maintien discontinu

[Gel ddcf8ca3c](https://github.com/yannick-fontan-1981/sra-playground/tree/ddcf8ca3c48f657fb8d78b5f4212f88c97ec4062) · [Protocole](U783-protocole.md) · [600 exécutions](evidence/U783b-native.json.gz) · [SS04](distillation/SS04.md) · [SS07](distillation/SS07.md)

K seul termine 8/40 jeux et 75/270 niveaux contre 74. Gain d'un niveau sur SS04, aucune perte. A atteint 29/80. B conserve 46/190. Les quinze conditions représentent 29 814 gestes vérifiés par rejeu natif. Les premiers projets et le maintien immédiat ne sont pas des arbitres universels. Le pilote et le jury restent inchangés.

## Au moment du passage

Au geste 219 de SS04, K peut descendre au lieu de s'arrêter. La première recherche atteint son plafond de 7 500 développements pour trouver un maintien indépendant. Elle a déjà rencontré une ouverture temporaire. Le calcul de poursuite depuis cet état demande 3 365 développements. Les engagements sont repris dans le même monde, avec le reliquat de budget. Le contrôle final admet le projet complet de 41 gestes.

L'acteur atteint 206 au geste 233. Les onze images de retour suivantes montrent l'appui vacant. Au geste 245 l'acteur y revient, puis une caisse prend sa place au geste 246. L'interruption a été permise et anticipée. La condition est réalisée à temps pour passer. Retirer l'usage du préfixe redonne cinq niveaux sur SS04. Accepter directement la première ouverture sans continuer à chercher un support indépendant termine aussi six niveaux en un geste de moins mais perd le septième de SS07. La politique commune conserve les deux acquis.

## Lire une transformation

Sur SS07, sans apprentissage du matériau, le modèle prévoit au geste 445 deux apparences possibles du passage. Les bras de trois motifs s'uniformisent autour de la marque centrale quand le contact est occupé. Une lecture limitée au centre conduisait à déclarer le contact sans effet et à annuler la poursuite. En tenant compte de la bordure, la commande suivante devient possible.

Dans l'autre condition, K a enregistré neuf mesures compatibles avec la transformation d'une charge en surface porteuse dans six épisodes distincts. La dernière vient du geste 344. Le huitième départ, au geste 432, propose comme mur la couleur auparavant transformable. Le modèle reconstruit un second terrain en échangeant les hypothèses sur les deux matériaux. Une seule relecture de cette nature sur les 40 départs. Les confirmations de deux épisodes suffisent. La première divergence de commande contre U782 reste au geste 446.

| SS07 | Aucune correction | Lecture locale | Mémoire du matériau | Les deux |
|---|---:|---:|---:|---:|
| Niveaux | 7 | 7 | 7 | 7 |
| Gestes | 445 | 456 | 456 | 456 |

Le geste 456 dévoile un récepteur. Les projections ultérieures n'aboutissent pas. Le carré ne démontre aucun crédit dû à la lecture du matériau, malgré la différence de représentation. Pour distinguer les deux hypothèses, il reste à composer le transport vers une zone que la seule marche ne permet pas d'atteindre à cette dépense. La stabilité des couleurs d'une partie à l'autre n'est jamais supposée.

## Comparaisons et coûts

Quatorze mesures de transformation compatibles sur six parties. Les conséquences initiales des projets de mobilité comptent 1 149 confirmations, 13 démentis et 23 crédits sans image. Calcul direct à connaissances égales et permutation identiques au modèle. Durées indicatives sous charge. Aucun gain indépendant.

| Départ | Niv. | Gestes | Occasions | Recherches | Développements | Transitions | Suites reprises | Confirmés | Démentis | Non mesurés | Autre issue prévue | Arrêt |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| SS02 | 2 | 51 | 52 | 4 | 67353 | 270100 | 49 | 49 | 0 | 2 | 0 | development-budget |
| SS03 | 0 | 16 | 17 | 2 | 59868 | 244345 | 15 | 15 | 1 | 0 | 1 | surface-budget |
| SS04 | 6 | 259 | 260 | 11 | 84382 | 351906 | 253 | 253 | 0 | 6 | 0 | development-budget |
| SS05 | 6 | 281 | 282 | 10 | 11168 | 61650 | 275 | 275 | 0 | 6 | 0 | abstention |
| SS06 | 0 | 0 | 1 | 1 | 47059 | 282401 | 0 | 0 | 0 | 0 | 0 | surface-budget |
| SS07 | 7 | 456 | 457 | 20 | 54006 | 331511 | 445 | 445 | 4 | 7 | 0 | surface-budget |
| SS08 | 1 | 55 | 56 | 3 | 41959 | 214975 | 52 | 53 | 1 | 1 | 1 | surface-budget |
| SS09 | 1 | 58 | 59 | 4 | 49561 | 347491 | 56 | 56 | 1 | 1 | 1 | surface-budget |
| SS10 | 0 | 5 | 6 | 8 | 25037 | 170792 | 1 | 1 | 4 | 0 | 1 | search-budget |
| SS18 | 0 | 4 | 5 | 3 | 44112 | 265706 | 2 | 2 | 2 | 0 | 2 | surface-budget |

| Bras | Niv. A | Niv. B | Jeux | Niv. | Gestes | Départs actifs | Max branches | Recherches | Développements | Arêtes débitées | CPU ms | Médiane ms | p95 ms | Max ms | Processus Kio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 29 | 46 | 8 | 75 | 2037 | 17 | 29 | 167 | 510300 | 8028605 | 43480 | 6.566 | 12.885 | 1553.421 | 929280 |
| prior | 28 | 46 | 8 | 74 | 1985 | 17 | 29 | 166 | 504554 | 7858151 | 42328 | 6.358 | 13.232 | 1376.905 | 924660 |
| interim | 29 | 46 | 8 | 75 | 2026 | 17 | 29 | 168 | 515419 | 8026767 | 43297 | 6.429 | 12.456 | 1506.664 | 1007600 |
| current | 29 | 46 | 8 | 75 | 2037 | 17 | 29 | 167 | 511500 | 8028539 | 45722 | 6.632 | 14.866 | 1604.659 | 924660 |
| history | 29 | 46 | 8 | 75 | 2037 | 17 | 29 | 167 | 510312 | 8026833 | 42323 | 6.591 | 14.189 | 1554.204 | 929280 |
| stable | 28 | 46 | 8 | 74 | 1996 | 17 | 29 | 165 | 499435 | 7859989 | 41107 | 6.369 | 12.438 | 1452.232 | 929280 |
| direct | 29 | 46 | 8 | 75 | 2037 | 17 | 29 | 167 | 510300 | 8028605 | 43828 | 6.432 | 14.206 | 1495.307 | 1007600 |
| permuted | 29 | 46 | 8 | 75 | 2037 | 17 | 29 | 167 | 510300 | 8028605 | 43221 | 6.948 | 14.015 | 1632.881 | 929280 |
| first | 23 | 35 | 6 | 58 | 1577 | 17 | 29 | 149 | 537136 | 7228447 | 36891 | 6.555 | 12.837 | 1483.223 | 924660 |
| instant | 28 | 46 | 8 | 74 | 1934 | 17 | 29 | 164 | 504653 | 7753094 | 41253 | 6.25 | 12.353 | 1460.878 | 979288 |
| refuse | 28 | 46 | 8 | 74 | 1996 | 17 | 29 | 165 | 499435 | 7859989 | 41035 | 6.585 | 13.589 | 1340.387 | 924660 |
| paint | 29 | 46 | 8 | 75 | 2026 | 17 | 29 | 168 | 515383 | 8028539 | 42719 | 6.489 | 13.497 | 1527.299 | 929280 |
| paid | 29 | 46 | 8 | 75 | 2026 | 17 | 29 | 168 | 514819 | 8026833 | 41718 | 6.424 | 12.602 | 1459.528 | 924660 |
| robust | 29 | 46 | 8 | 75 | 2037 | 17 | 29 | 167 | 510300 | 8028605 | 45072 | 6.538 | 14.234 | 1510.082 | 1007600 |
| local | 29 | 46 | 8 | 75 | 2026 | 17 | 29 | 168 | 515419 | 8026833 | 41904 | 6.251 | 13.25 | 1505.464 | 924660 |

354 tests communs avant le gel et deux contrôles ciblés sur l'archive.

```sh
node --max-old-space-size=6000 scripts/unified/material-projects-verdict.mjs
node --test tests/unified/common-material-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```