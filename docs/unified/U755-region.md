# U755b · À quelles conditions réutiliser un raisonnement d'accès ?

Révision des essais `c801c2b7e995b1511abadad03fb3498c81deb164`. [U754](U754-disponibilite.md) avait isolé quatre présentations perdues en cherchant le moyen de passage. À chaque pas, le modèle recalculait depuis sa nouvelle position ce qui restait accessible. En C exposé, le retrait de ce recalcul récupère les quatre pertes. Sur A+B, l'anticipation élimine un détour et le nombre de niveaux reste inchangé.

## Ce qui peut durer

Une exploration complète prouve, dans le graphe supposé, l'ensemble des sommets accessibles depuis une origine. Si le nouvel ancrage est dans cet ensemble et si l'on prouve qu'il peut retourner à l'origine, les deux ensembles sont égaux par composition de chemins. En changeant d'ancrage, on conserve cette égalité par transitivité. On exige une arête de retour explicite, condition suffisante qui peut coûter une recherche inutile si un retour plus long existe.

La [validation](../../src/gsa/knowledge/common/availability.mjs) refait et paie le contrôle des sorties effectives des sommets de la région, y compris obstacles et refus, sous la même hypothèse de fermeture. Une sortie nouvelle invalide la preuve. Une interruption de recherche ne crée aucune preuve négative. La liste des moyens utilisables est recalculée, car il faut parfois quitter la commande déjà occupée pour la réactiver. Aucune action retenue en mémoire. Aucune persistance entre épisodes.

## Série synthétique exposée

Les huit conditions repartent chacune deux fois de zéro sur les 320 présentations de U754. Les deux témoins sans réemploi reproduisent toutes les empreintes antérieures. Résultats par couple géométrie et loi, dans les deux apparences, puis par présentation. Les mêmes 110 couples sont physiquement atteignables dans le budget.

| Conditions | Couples /160 | Présentations /320 | Gestes | Recherches | Développements | Transitions et contrôles |
|---|---:|---:|---:|---:|---:|---:|
| Après indice | 56 | 128 | 2 397 | 1 410 | 78 328 | 1 442 487 |
| Après indice et réemploi | 59 | 132 | 2 422 | 1 212 | 71 685 | 1 508 543 |
| Anticipation | 74 | 163 | 2 466 | 1 440 | 96 240 | 1 494 990 |
| Anticipation et réemploi K | 78 | 168 | 2 499 | 1 181 | 87 608 | 1 581 717 |
| Calcul direct équivalent | 78 | 168 | 2 499 | 1 181 | 87 608 | 1 581 717 |
| Premier choix | 76 | 158 | 2 408 | 1 208 | 90 562 | 1 498 402 |
| Sans projection de l'inversion | 22 | 49 | 482 | 716 | 29 650 | 553 754 |
| Sans filtrage de faisabilité | 23 | 53 | 919 | 581 | 26 899 | 653 352 |

Seuls les arrêts sur budget changent. Les présentations 113, 118, 119 et 159 sont récupérées, aux décisions 10, 8, 8 et 8. L'anticipation récupère également la présentation 135 au geste 6. Au premier écart, quatre recherches débitées au lieu de huit. Gain net apparié du réemploi de trois couples après indice ou quatre avec anticipation, sans perte des deux côtés. Trois géométries améliorées avec anticipation. L'interaction de +1 ne correspond à **aucun** cas exigeant les deux. Le premier choix reste compétitif, K gagne trois couples et en perd un contre lui. Le calcul direct retrouve toutes les empreintes.

En anticipant, 60 présentations consultent une preuve réutilisée. Les vérifications coûtent 86 727 transitions de plus en tout, pour 259 recherches et 8 632 développements de moins. Les cinq gains se prolongent au-delà des anciennes abstentions. Le premier passage du modèle coûte 26,811 s CPU et le second 26,390 s, contre 17,281 et 22,468 s sans réemploi. Trois processus concurrents et charges variables. Aucun bénéfice de vitesse démontré. Le contrôle explicite améliore l'usage d'un budget de recherches limité.

## A+B depuis la première image

[560 parcours et 5 994 gestes natifs avec rejeu](evidence/U755b-native.json.gz). K, calcul direct, ordre permuté avec duplication et catalogue plat donnent **5 jeux sur 40, 35 niveaux sur 270, 437 gestes**. Le direct reproduit les preuves normalisées. Tous les crédits sont dans B, aucune commande sur les dix départs A. Sur six départs avec action, 313 commandes sont prises entre plusieurs possibilités, 472 occasions au total. Les 35 abstentions correspondent à 34 absences d'opération ancrée et un manque de différence exploitable.

| Contrôle | Jeux | Niveaux | Gestes |
|---|---:|---:|---:|
| K, direct, plat, permuté, sans réemploi, sans filtrage ou contrôle complet des parties | 5 | 35 | 437 |
| Hypothèse tardive avec ou sans réemploi, ou réglage U752 | 5 | 35 | 439 |
| Réactif | 5 | 35 | 438 |
| Sans parties | 5 | 34 | 432 |
| Simulation privée d'influence | 5 | 34 | 435 |
| Premier choix | 4 | 27 | 313 |

Seule divergence de K contre U752, CAVA au geste global 21. La simulation anticipée clique en (27, 35) et évite les clics (27, 7), (34, 21) avant d'arriver au même endroit. Les trois crédits prennent 7, 12 et 17 gestes. Le déplacement cesse d'être identifiable après le geste global 40. La conservation de région n'apporte aucun gain natif. K utilise 2 996 développements, 47 recherches et 660 072 transitions et contrôles. Médiane 4,947 ms, p95 13,531 ms, maximum 88,101 ms, au plus 29 branches. Le [relais U753](U753-relais.md) reste déficitaire. Un essai distinct doit vérifier si la perte du mobile justifie aussi de perdre le souvenir d'une destination visible.

## Reproduction

[Essais C](evidence/U755b-arcade.json.gz) et [bilan apparié](evidence/U755b-arcade-summary.json.gz). Les deux exécutions sur des copies propres de U755a sont suivies des contrôles sur cette remise. Les répertoires de travail doivent être neufs. 149 tests communs au gel, puis 12 ciblés dont les deux contrôles du bilan.

```
node scripts/unified/readiness-trials.mjs ../u-lab/U755-native model,late,guard,early,reactive,screen,cold,full,noparts,monitor,direct,flat,permuted,first 4
node scripts/unified/readiness-arcade.mjs ../u-lab/U755-arcade.json.gz
node scripts/unified/readiness-verdict.mjs docs/unified/evidence/U755b-native.json.gz ../u-lab/U755-native
node scripts/unified/readiness-arcade-verdict.mjs docs/unified/evidence/U755b-arcade-summary.json.gz
node --test --test-concurrency=2 tests/unified/common-readiness.test.mjs tests/unified/common-region.test.mjs tests/unified/common-cause-access.test.mjs tests/unified/common-arcade-verdict.test.mjs
```

L'enregistrement C a été recopié à octets identiques dans les preuves. Pour utiliser les preuves présentes, exécuter les deux vérificateurs sans argument. Pas de nouveau tirage, d'élargissement des droits ni de modification de la référence usuelle.
