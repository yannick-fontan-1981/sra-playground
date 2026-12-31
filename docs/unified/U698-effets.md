# U698 · Distinguer un lieu qui change du support qui se déplace

[Version mesurée](https://github.com/yannick-fontan-1981/sra-playground/commit/3aa5c1c79f1ef8a4ddca2c18d5359e5ad28bbc8c) · [Prévisions et observations](evidence/U698b-previews.json.gz) · [Protocole](U687-protocole.md)

## Ce qui est mesuré

Population B native de développement. Sur 2 913 commandes historiques, trois sont des restaurations et 190 donnent un crédit sans image comparable. Reste **2 720 retours visibles**, répartis en 190 niveaux. Chaque lecteur observe le geste choisi par le pilote U630g. Aucun lecteur ne fournit de décision. Les images sont contrôlées contre le rejeu historique. Les prévisions des neuf bras sont fixées et empreintées avant le premier accès au retour dans la boucle de mesure.

Le témoin RelativeEdits rattache un fragment visible à un point ou à un objet. Il réapplique des changements observés sous translation, rotation ou renommage. Son arbre de préférence historique peut survivre aux niveaux, ses fragments sont locaux. La nouvelle lecture réutilise la segmentation et les déplacements entre composants et construit des hypothèses pour le niveau seul. Un lieu peut changer de matière. Une région distante peut dépendre du point visé. Un porteur peut changer de place en suivant une trajectoire ou arriver au point indiqué. La famille de ces explications est fournie. Le lecteur choisit les instances à partir de ce que les commandes précédentes ont produit. Un échec modifie la préférence locale.

Les changements annoncés doivent être tous corrects pour obtenir un succès partiel. Pour un déplacement, il faut de plus retrouver la silhouette prédite à l’arrivée et observer la disparition d’une partie de la matière précédente au départ. Une copie qui laisse intact le point de départ échoue. Une correspondance visuelle ne prouve pas à elle seule l’identité. La colonne image entière exige que l’ensemble des changements de pixels coïncide exactement avec le fragment. Des pixels supplémentaires non prévus suffisent à la faire échouer. Le témoin ne s’engage pas sur l’identité. Le tableau donne donc aussi les résultats sur les pixels seuls.

| Lecture | Mesurées | Pixels annoncés exacts | Succès partiels stricts | Erreurs strictes | Image entière |
|---|---:|---:|---:|---:|---:|
| Fragments historiques | 1504 | 1132 | 1132 | 372 | 320 |
| Remplacement au contact | 331 | 202 | 202 | 129 | 39 |
| Porteurs concurrents | 1827 | 1338 | 1311 | 516 | 48 |
| Direct aux mêmes hypothèses | 1827 | 1338 | 1311 | 516 | 48 |
| Sans déplacement | 490 | 290 | 290 | 200 | 48 |
| Sans arrivée au point indiqué | 1809 | 1238 | 1207 | 602 | 48 |
| Sans poursuite du mouvement | 604 | 406 | 404 | 200 | 48 |
| Classement sans révision | 1809 | 1321 | 1258 | 551 | 48 |
| Contour identique imposé | 1808 | 1326 | 1299 | 509 | 43 |

## Ce qui change réellement

Le lecteur gagne 543 prévisions strictes et en perd 364. Il ajoute aussi 361 erreurs et en retire 217. La précision conditionnelle passe de 75,27 % à 71,76 %. Les changements de pixels couverts exactement sur l’image entière reculent de 320 à 48. **Aucun remplacement global ne se justifie.** Sur LS19 et LS20 réunis, le gain atteint 269 prévisions. Sans ces deux longues trajectoires, il reste un recul de 90.

À poids égal par niveau, la part des retours mesurables avec une prévision stricte correcte passe de 28,93 % à 31,10 %. À poids égal par jeu, de 29,43 % à 32,65 %. En nombre de succès stricts, 59 niveaux progressent, 64 reculent et 67 restent à égalité. Treize jeux progressent, douze reculent et cinq restent stables. Ces nombres concernent la prévision sur trajet imposé. Ils ne mesurent aucune résolution.

Sur les 1 517 hypothèses choisies de déplacement, 1 116 arrivées et 1 394 libérations sont visibles. Il en reste 1 115 avec toutes les vérifications conjointes. Le retrait de la possibilité d’arriver au point indiqué perd 110 prévisions et en gagne six, avec 86 erreurs supplémentaires en net. Seules 31 des 82 prévisions de zone distante sur clic réussissent. La suite doit mieux distinguer les ancres et réutiliser les effets compatibles des autres représentations.

**Borne a posteriori.** Une concurrente correcte était présente lors de 184 erreurs parmi 516 et de 120 abstentions parmi 893. Sur ces dernières, 104 sont des égalités de classement. On ne peut pas utiliser cette information au choix. Le besoin est de reconnaître la fiabilité relative d’une interprétation dans son contexte, avec les seuls retours antérieurs. Les 893 abstentions comprennent les situations où aucune explication ne pouvait encore être induite.

## Résultats par jeu

« Avant » désigne le témoin, « après » les porteurs concurrents. Les deux dernières colonnes comparent le nombre de prévisions strictes réussies dans chaque niveau. Les groupes sont les identifiants d’exclusion de U687.

| Jeu | Groupe | Retours | Succès avant | Erreurs avant | Succès après | Erreurs après | Abstentions après | Niveaux en hausse | En recul |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| AMZE | 75 | 28 | 6 | 0 | 21 | 0 | 7 | 6 | 0 |
| AS66 | 15 | 69 | 13 | 21 | 13 | 22 | 34 | 3 | 3 |
| CATL | 19 | 46 | 0 | 8 | 1 | 8 | 37 | 1 | 0 |
| CATR | 24 | 27 | 9 | 0 | 6 | 3 | 18 | 0 | 3 |
| CAVA | 39 | 78 | 40 | 0 | 30 | 6 | 42 | 2 | 3 |
| CONN | 61 | 35 | 29 | 0 | 17 | 1 | 17 | 0 | 6 |
| DAME | 55 | 53 | 15 | 5 | 18 | 7 | 28 | 3 | 1 |
| DICO | 23 | 56 | 23 | 0 | 9 | 6 | 41 | 0 | 6 |
| DNOI | 58 | 53 | 18 | 13 | 19 | 20 | 14 | 1 | 1 |
| FITE | 14 | 41 | 10 | 4 | 25 | 6 | 10 | 5 | 0 |
| FT09 | 66 | 69 | 10 | 0 | 58 | 1 | 10 | 6 | 0 |
| HOLE | 34 | 65 | 11 | 9 | 7 | 10 | 48 | 0 | 4 |
| LOGI | 70 | 10 | 4 | 0 | 4 | 0 | 6 | 0 | 0 |
| LS19 | 66 | 328 | 157 | 47 | 306 | 13 | 9 | 8 | 0 |
| LS20 | 66 | 404 | 242 | 61 | 362 | 27 | 15 | 7 | 0 |
| MEMO | 77 | 54 | 2 | 2 | 0 | 8 | 46 | 0 | 2 |
| MIND | 62 | 74 | 13 | 20 | 13 | 8 | 53 | 2 | 2 |
| REWI | 17 | 12 | 0 | 0 | 0 | 0 | 12 | 0 | 0 |
| RLAI | 22 | 10 | 0 | 0 | 0 | 0 | 10 | 0 | 0 |
| SB26 | 66 | 116 | 50 | 43 | 1 | 31 | 84 | 0 | 8 |
| SC25 | 66 | 121 | 58 | 21 | 32 | 22 | 67 | 0 | 5 |
| SEQN | 38 | 41 | 0 | 0 | 3 | 7 | 31 | 3 | 0 |
| SERI | 44 | 18 | 0 | 0 | 1 | 0 | 17 | 1 | 0 |
| SKBN | 5 | 107 | 27 | 8 | 97 | 2 | 8 | 6 | 0 |
| SS02 | 42 | 436 | 275 | 54 | 161 | 240 | 35 | 0 | 7 |
| STCK | 27 | 35 | 0 | 4 | 3 | 5 | 27 | 1 | 0 |
| SYME | 59 | 72 | 11 | 21 | 19 | 36 | 17 | 3 | 0 |
| THER | 35 | 19 | 10 | 1 | 0 | 4 | 15 | 0 | 6 |
| TR87 | 66 | 148 | 12 | 30 | 0 | 23 | 125 | 0 | 4 |
| ZIPP | 25 | 95 | 87 | 0 | 85 | 0 | 10 | 1 | 3 |

## Coût et reproduction

Les deux formes sollicitées de l’atlas sont `world.motion.trace` et `world.motion.drift`. On réserve aussi les branches de recherche des producteurs pour le direct. Le calcul direct reproduit toutes les propositions, leurs classements et les verdicts. Cette égalité ne justifie aucune attribution à la taille de l’atlas. Pour le lecteur, maximum de 32 branches, coupure au moins une fois sur 605 gestes. Ces coupures incluent les réservations de place pour interpréter le retour. On compte 15 278 inscriptions ou rappels de lois, 229 012 opérations de projection et de vérification budgétées et 92 572 contrôles. Ce sont des dépenses. Le témoin historique a testé 134 036 liaisons selon son propre compteur, non comparable aux branches de l’atlas.

| Temps par commande, ms | Médiane | p95 | Max | Médiane hors capteurs | p95 hors capteurs | Max hors capteurs |
|---|---:|---:|---:|---:|---:|---:|
| Historique | 1,657 | 4,001 | 48,906 | 0,249 | 0,574 | 12,886 |
| Lecteur | 1,652 | 3,992 | 98,302 | 0,266 | 0,640 | 8,000 |
| Direct | 1,542 | 3,733 | 80,591 | 0,162 | 0,407 | 34,327 |

Mesure de la préparation, de la prévision et de la révision. Aucune recherche d’itinéraire. Les ordres tournent à chaque geste. Compilation, entrée dans le processus, validation des images et sérialisation d’archive sont hors chronomètre individuel. Série unique avec d’autres travaux en cours. Cumul de 5,712 s, 5,895 s et 5,402 s respectivement. Ce contrôle ne qualifie aucune amélioration de vitesse.

```sh
node scripts/unified/allowed-observations.mjs ../public-B
node --max-old-space-size=4096 scripts/unified/effect-previews.mjs ../public-B ../observation.json.gz
node scripts/unified/effect-previews.mjs check docs/unified/evidence/U698b-previews.json.gz
node scripts/unified/effect-breakdown.mjs docs/unified/evidence/U698b-previews.json.gz
node --test tests/unified/effect-locations.test.mjs
```

Le contrôle de l’archive recalcule les empreintes et les agrégats. Le contrôle des prédictions contre les images nécessite la première paire de commandes avec l’environnement natif disponible. Les passages U698 sont du développement. Aucune nouvelle admission et aucune adaptation au jury.
