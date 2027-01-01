# U774 · La dépense d’une hypothèse dépend de sa pertinence

[Protocole](U774-protocole.md) · [C exposé](evidence/U774b-twins.json.gz) · [Rendu contrôlé](evidence/U774c-pitch.json.gz) · [A+B](evidence/U774d-native.json.gz) · [Fiche FT09](distillation/FT09.md)

Le même moteur retrouve **138/224 couples** sous les deux apparences de U773, contre 101 précédemment. Les 37 gains concernent 23 bases et aucune perte n’est observée sur ce lot de développement. Sur les **40 départs natifs**, K se maintient à huit jeux et 52 niveaux. La nouvelle règle d’économie n’y change aucune décision. Aucune promotion.

## U774b · Part de chaque mécanisme

| Couples complets | Calcul de toutes les liaisons | Construction différée |
|---|---:|---:|
| Sans prévision du silence | 101 | 135 |
| Avec prévision du silence | 103 | 138 |

L’interaction vaut **+1**. Un seul couple réunit les deux besoins, la base 49 sous la loi distante. Dans le grand rendu, avant modification, le modèle envisage une association mais n’a plus les moyens de la développer. Une autre proposition choisit le site 30 sans suite. Avec calcul différé, sur 18 candidats un seul domine. La prévision d’un effet vide transforme le site 13 en question utile. Le geste n’altère rien. Le retour écarte le contact, le site 11 change son voisin, le site 23 donne le crédit. Les deux rendus sont résolus en trois gestes chacun. La seule prévision du silence suffisait sur le petit rendu. Ce résultat est une interaction pour le critère des deux apparences, vérifiée sur une situation exposée.

Face au modèle qui prévoit déjà le silence, la construction différée apporte 35 gains robustes sur 21 bases. Elle change 60 parcours dès le premier geste, avec 48 victoires supplémentaires et 12 changements sans effet sur le résultat. Le contrôle qui traite également les rangs inférieurs à prix égal retrouve 103/224. Le direct et la permutation reproduisent toutes les décisions de la version à 138. Le bénéfice tient à l’ordre de construction des possibilités dans ce cadre.

**Coût réel.** 446 appels au classement. Sur 2 964 hypothèses candidates, 394 affectations de sites effectivement développées et 2 570 différées. Les opérations de classement et d’apprentissage restent débitées. En imposant tous les rangs, 2 092 affectations sont développées et 66 appels s’arrêtent avant d’épuiser la liste. On ne peut pas chiffrer 2 570 économies supplémentaires face à ce témoin qui s’arrête lui-même. Le total de branches tombe de 10 802 à 10 129 par rapport au bras explicit. Déplacements, temps CPU et coûts de validation augmentent avec les parcours supplémentaires. Aucun gain de vitesse établi.

### Différences par famille

Les deux premières colonnes correspondent aux plafonds de l’examinateur lorsque la loi est connue ou lorsque seule la paire est connue. « Silence seul » désigne la prévision silencieuse avec le calcul antérieur. « Groupé » suspend le contrôle par origine.

| Famille | Loi | Paire | Combiné | Relatif | Absolu | Court | Court tronqué | Silence seul | Local | Groupé | Monotone |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| relative | 28 | 28 | 24 | 24 | 0 | 21 | 19 | 16 | 16 | 24 | 2 |
| absolute | 30 | 30 | 26 | 0 | 26 | 24 | 22 | 22 | 15 | 26 | 10 |
| chain | 24 | 24 | 12 | 8 | 6 | 9 | 9 | 6 | 12 | 12 | 2 |
| distant | 29 | 29 | 29 | 13 | 16 | 29 | 29 | 19 | 26 | 29 | 29 |
| boundary | 32 | 32 | 32 | 16 | 16 | 32 | 32 | 30 | 32 | 32 | 32 |
| meaning | 32 | 24 | 15 | 14 | 16 | 15 | 15 | 10 | 15 | 15 | 15 |
| rare | 32 | 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| all | 207 | 191 | 138 | 75 | 80 | 130 | 126 | 103 | 116 | 140 | 90 |

Sur les 53 réussites manquantes par rapport au plafond de 191, 33 relèvent des familles à buts différents et 20 des familles à effets différents. La seule règle de contact gagne encore 13 couples que la politique complète ne résout pas et en perd 35. Une impossibilité dans le scénario d’effet conjoint ne prouve pas l’impossibilité de l’action locale. C’est une piste distincte de la dépense d’une hypothèse.

**Contre-témoin.** Retirer la vérification par source donne cette fois 140/224, deux gains pour la règle dépendante du signe rare et aucune perte. Sur ces deux bases, la règle concurrente constante reste sans preuve de réussite. Les 64 pertes vues précédemment avec ce retrait ne permettent donc plus de conclure qu’un contrôle strict était toujours justifié. La taille de son ensemble de candidats changeait aussi le coût. Il faut séparer connaissance incertaine, essai provisoire et transfert durable.

### Tous les contrôles en C

Chaque bras comprend 448 épisodes. Succès aux deux rendus sur 224, bases complètes sur 112. Les bases partielles ont un à trois crédits. Gains et pertes par rapport à model, parcours différents par épisode. Les arrêts incluent ceux dès l’ouverture.

| Bras | Petit | Grand | Deux | Complet | Partiel | Aucun départ | Arrêts | Gestes | Gains | Pertes | Parcours différents | Neutres |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 142 | 138 | 138 | 60 | 20 | 130 | 162 | 1113 | 0 | 0 | 0 | 0 |
| prior | 126 | 101 | 101 | 44 | 27 | 186 | 215 | 929 | 0 | 37 | 113 | 60 |
| explicit | 129 | 103 | 103 | 46 | 25 | 186 | 210 | 935 | 0 | 35 | 60 | 12 |
| lazy | 139 | 135 | 135 | 57 | 23 | 130 | 168 | 1108 | 0 | 3 | 59 | 53 |
| paid | 129 | 103 | 103 | 46 | 25 | 188 | 210 | 933 | 0 | 35 | 60 | 12 |
| direct | 142 | 138 | 138 | 60 | 20 | 130 | 162 | 1113 | 0 | 0 | 0 | 0 |
| permuted | 142 | 138 | 138 | 60 | 20 | 130 | 162 | 1113 | 0 | 0 | 0 | 0 |
| first | 136 | 131 | 130 | 53 | 27 | 130 | 169 | 1131 | 0 | 8 | 110 | 97 |
| drop | 132 | 127 | 126 | 51 | 27 | 130 | 183 | 1106 | 0 | 12 | 110 | 89 |
| local | 121 | 116 | 116 | 26 | 68 | 76 | 197 | 1132 | 13 | 35 | 233 | 136 |
| relative | 75 | 75 | 75 | 29 | 17 | 262 | 286 | 758 | 10 | 73 | 172 | 2 |
| absolute | 84 | 80 | 80 | 32 | 18 | 248 | 276 | 683 | 7 | 65 | 152 | 8 |
| ranked | 142 | 138 | 138 | 60 | 20 | 130 | 162 | 1113 | 0 | 0 | 0 | 0 |
| monotone | 90 | 90 | 90 | 36 | 18 | 228 | 262 | 662 | 0 | 48 | 100 | 0 |
| pooled | 144 | 140 | 140 | 60 | 22 | 122 | 158 | 1121 | 2 | 0 | 8 | 4 |
| noSymbol | 0 | 0 | 0 | 0 | 0 | 442 | 448 | 42 | 0 | 138 | 316 | 36 |
| unlinked | 136 | 131 | 130 | 53 | 27 | 130 | 169 | 1131 | 0 | 8 | 110 | 97 |
| plainFirst | 134 | 129 | 128 | 51 | 29 | 130 | 173 | 1121 | 0 | 10 | 117 | 100 |
| rebuild | 142 | 138 | 138 | 60 | 20 | 130 | 162 | 1113 | 0 | 0 | 0 | 0 |
| disabled | 0 | 0 | 0 | 0 | 0 | 434 | 448 | 14 | 0 | 138 | 320 | 40 |

Les 8 960 épisodes totalisent 18 371 gestes. Le CPU agrège le processus de contrôle en secondes. Chargement et somme des instanciations en millisecondes, puis latences par décision. Les temps sont descriptifs, avec travail concurrent.

| Bras | Dév. | Recherches | Arêtes | Enquêtes | Sondes | Tests | Branches | Max. | CPU | Chargement | Instances | Médiane / p95 / max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| model | 464 | 450 | 14722560 | 896 | 216 | 1002854 | 10129 | 31 | 13,58 | 313,9 | 182,2 | 5,91 / 16,90 / 123,49 | 362 |
| prior | 361 | 361 | 14420859 | 896 | 106 | 1003763 | 10759 | 31 | 12,22 | 314,7 | 202,5 | 6,03 / 17,21 / 135,67 | 364 |
| explicit | 381 | 370 | 14442588 | 896 | 186 | 1003784 | 10802 | 31 | 12,28 | 308,9 | 195,7 | 6,09 / 17,24 / 133,46 | 365 |
| lazy | 439 | 439 | 14700030 | 896 | 128 | 1002835 | 10086 | 32 | 12,81 | 303,6 | 185,6 | 5,50 / 16,67 / 129,10 | 362 |
| paid | 381 | 370 | 14723910 | 896 | 186 | 1004104 | 11118 | 31 | 12,02 | 318,4 | 183,0 | 5,65 / 14,62 / 129,46 | 365 |
| direct | 464 | 450 | 14722560 | 896 | 216 | 1002854 | 10129 | 31 | 12,39 | 327,7 | 51,4 | 5,13 / 15,58 / 64,82 | 348 |
| permuted | 464 | 450 | 14722560 | 896 | 216 | 1002854 | 10129 | 31 | 12,77 | 325,7 | 178,2 | 5,34 / 15,42 / 127,15 | 366 |
| first | 458 | 444 | 14720325 | 896 | 240 | 1002886 | 10155 | 32 | 13,14 | 343,0 | 175,6 | 5,56 / 15,16 / 143,55 | 364 |
| drop | 477 | 463 | 14713343 | 896 | 214 | 1002855 | 10115 | 32 | 13,98 | 250,9 | 204,9 | 5,88 / 18,03 / 98,13 | 363 |
| local | 375 | 375 | 14621477 | 896 | 0 | 1002819 | 10086 | 32 | 12,55 | 246,3 | 202,1 | 5,70 / 17,21 / 123,71 | 365 |
| relative | 352 | 346 | 8522504 | 896 | 112 | 576708 | 8926 | 31 | 12,05 | 247,9 | 210,8 | 6,68 / 16,56 / 113,51 | 359 |
| absolute | 330 | 322 | 8390982 | 896 | 108 | 576442 | 8599 | 31 | 11,08 | 255,7 | 216,0 | 6,87 / 16,62 / 94,20 | 365 |
| ranked | 464 | 450 | 14722336 | 896 | 216 | 1002854 | 10129 | 31 | 13,55 | 267,5 | 189,5 | 5,73 / 18,04 / 102,85 | 369 |
| monotone | 414 | 400 | 14320484 | 896 | 116 | 1001902 | 8576 | 31 | 11,73 | 268,5 | 209,7 | 7,06 / 18,40 / 111,55 | 365 |
| pooled | 472 | 458 | 14750974 | 896 | 216 | 1003006 | 10289 | 31 | 14,16 | 259,1 | 190,1 | 5,74 / 17,59 / 95,55 | 365 |
| noSymbol | 94 | 94 | 10649898 | 896 | 0 | 788282 | 6824 | 30 | 7,19 | 251,5 | 211,2 | 7,46 / 15,85 / 95,75 | 347 |
| unlinked | 458 | 444 | 14732285 | 896 | 240 | 1002886 | 10155 | 32 | 12,67 | 224,6 | 186,0 | 5,19 / 14,86 / 94,71 | 364 |
| plainFirst | 432 | 432 | 14688879 | 896 | 126 | 1002854 | 10097 | 32 | 12,53 | 233,2 | 182,4 | 5,47 / 14,96 / 88,37 | 363 |
| rebuild | 1203 | 1175 | 15150301 | 896 | 216 | 1003579 | 11283 | 31 | 12,94 | 225,6 | 177,8 | 5,65 / 14,81 / 90,99 | 363 |
| disabled | 0 | 0 | 274374 | 448 | 0 | 145320 | 2044 | 29 | 4,20 | 235,4 | 189,3 | 4,61 / 9,33 / 74,56 | 159 |

## U774c · Ce que le rendu coûte

Variation synthétique de développement à origine et palette fixes. 2 688 épisodes, 6 365 commandes. Chaque colonne de résultats compte les réussites sur 224. La colonne de droite mesure les interruptions initiales pour limite de regroupement ou d’hypothèses dans les trois vues.

| Bras | Motif 3, pas 4 | Motif 3, pas 7 | Motif 6, pas 7 | Limites |
|---|---:|---:|---:|---|
| Ancien | 126 | 126 | 112 | 16 / 16 / 34 |
| Silence seul | 129 | 129 | 114 | 16 / 16 / 34 |
| Différé seul | 139 | 139 | 140 | 0 / 0 / 0 |
| Combiné | 142 | 142 | 142 | 0 / 0 / 0 |

Le changement de pas seul ne modifie aucune issue. À pas constant, le motif plus grand fait perdre 14 issues à l’ancien et 15 au silence seul. Aucune issue ne change pour le combiné. Les branches utilisées à l’ouverture y passent pourtant de 3 088 à 4 160. L’invariance du résultat dans ce contrôle ne se généralise pas à toutes les images. Sur les deux rendus originaux, quatre pertes demeurent sur le grand, deux en comparaison des groupes et deux dans le projet.

## U774d · Même politique sur A+B

320 parcours et 6 646 gestes. Aucun changement de résultat des bras complets par rapport à U772. K atteint 1 jeu et 8 niveaux sur A, 7 jeux et 44 niveaux sur B. Aucun nouveau jeu gagné par effet de bord, ni perte du bras complet. Le retrait du classement garde 6 jeux et 41 niveaux. Le direct et la permutation reproduisent les décisions. Les 32 abstentions initiales du bras complet persistent.

Sur FT09 la première construction conserve les deux liaisons de même force. Aucune hypothèse dominée n’a été écartée en natif. La comparaison du silence déplace le premier geste du dernier niveau de (6, 16) à (54, 40), au 63ᵉ geste global. La cause distante seule est écartée et les deux autres restent possibles. Le parcours retrouve celui du projet court corrigé de U772. Douze clics diffèrent du précédent modèle complet, toujours six niveaux en 75 gestes. L’effet sur la décision vient donc de la prévision supplémentaire, pas de la dépense différée. Sur CATR, le classement a été appelé à l’ouverture sans trouver d’hypothèse admissible. Les deux parcours FT09, avec et sans silence, restent accessibles.

| Condition | Jeux | Niveaux | Gestes | Dév. | Recherches | Arêtes | Max. | CPU s | Médiane / p95 / max. ms | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| model | 8 | 52 | 852 | 25795 | 101 | 2093975 | 29 | 57,37 | 6,4 / 14,2 / 292,4 | 807 |
| prior | 8 | 52 | 852 | 25795 | 101 | 2093681 | 29 | 57,03 | 6,3 / 15,9 / 302,8 | 807 |
| explicit | 8 | 52 | 852 | 25795 | 101 | 2093710 | 29 | 57,92 | 6,2 / 14,9 / 280,6 | 807 |
| lazy | 8 | 52 | 852 | 25795 | 101 | 2093946 | 29 | 57,61 | 6,1 / 13,5 / 187,3 | 807 |
| paid | 8 | 52 | 852 | 25795 | 101 | 2093975 | 29 | 53,99 | 7,3 / 16,2 / 250,7 | 807 |
| direct | 8 | 52 | 852 | 25795 | 101 | 2093975 | 29 | 53,53 | 6,8 / 16,4 / 275,6 | 807 |
| permuted | 8 | 52 | 852 | 25795 | 101 | 2093975 | 29 | 53,65 | 7,0 / 15,5 / 294,4 | 807 |
| first | 6 | 41 | 682 | 24637 | 86 | 1855582 | 29 | 45,19 | 6,5 / 15,8 / 273,0 | 807 |

Une campagne F renouvelée exigerait de vérifier l’exécution dans le relais réel. Le dernier F mesuré reste U771c. Ces 320 exécutions concernent exclusivement K et ses témoins. Aucun résultat par cumul de lecteurs.

## Reproduction et décision

Révision de calcul `85661ac4eafb942d3d87607d4b1ba651e01f7bff`, Node 24.22.1. [Génération](U774-protocole.md) puis vérification des trois archives. Les trois contrôles C correspondant à U773 retrouvent leurs empreintes complètes. L’ancien K et le témoin silent de U772 sont vérifiés événement par événement. Les 21 contrôles ciblés ont réussi.

```sh
node scripts/unified/attainable-study.mjs
node scripts/unified/attainable-scale.mjs
node scripts/unified/attainable-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-attainable-verdict.test.mjs tests/unified/common-attainable.test.mjs tests/unified/common-referential-results.test.mjs tests/unified/common-referential.test.mjs tests/unified/common-projection-verdict.test.mjs
```

La construction différée reste expérimentale. Obtenir un contrôle sur des structures C inédites avec les mêmes réglages avant toute conclusion de transfert. La généralité de la règle de choix reste bornée aux conclusions complètes et aux scores qui ne changent pas en matérialisant les conséquences.
