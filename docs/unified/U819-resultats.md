# U819b · Transfert sur des correspondances et des délais inconnus

[Critères avant le tirage](U819-protocole.md) · [Code gelé](https://github.com/yannick-fontan-1981/sra-playground/tree/03cef6376141524b07679a26af41851bcf7fb12a) · [Preuves et première divergence de chaque parcours](evidence/U819b-transfer.json.gz) · [Origine de la question](distillation/TR87.md)

**Le candidat local réussit les cinq lois et les deux vues sur 19 structures sur 32. K10 et le spécialiste historique en réussissent chacun zéro sur les cinq lois conjointes. Le témoin de répétition bornée fait mieux avec 20 sur 32.** Conserver le sens d'une relation après un silence et réexaminer le contrôle est utile. Le critère de supériorité de l'estimation locale du délai sur le simple réessai échoue.

Les 32 structures tirées sont solubles sous les cinq lois actives dans les limites de gestes. Le juge de distance n'a subi aucune coupure. La signature de [recouvrement](../../scripts/unified/correspondence-judge.mjs) ne repère aucune répétition parmi elles ni avec U817–818. Les règles de construction, les symboles, les capteurs et les limites de durée restent partagés avec le développement. Une structure nouvelle sous cette signature n'est pas un monde natif inconnu.

## D'où viennent les écarts ?

Les 160 couples structure–loi valent chacun une réussite uniquement si les deux présentations gagnent. Aucun couple n'a une seule vue réussie. Les contrôles inertes et les quatre problèmes ambigus sont séparés.

| Loi, 32 structures | K10 | Maintien seul | Exclusion immédiate | Réessai | Délai partagé | Délai local | Spécialiste |
|---|---:|---:|---:|---:|---:|---:|---:|
| Cycle | 32 | 32 | 32 | 32 | 32 | 32 | 32 |
| Butée | 5 | 5 | 26 | 24 | 26 | 26 | 5 |
| Délai uniforme | 0 | 22 | 0 | 22 | 22 | 22 | 0 |
| Délai selon la position | 5 | 30 | 12 | 30 | 30 | 30 | 6 |
| Délai selon la valeur | 11 | 30 | 12 | 30 | 23 | 23 | 10 |

| Famille | K10 | Réessai | Délai local | Spécialiste | Toutes lois, local |
|---|---:|---:|---:|---:|---:|
| Résultat, expansion finale | 18 | 40 | 40 | 18 | 8/8 |
| Résultat, contraction finale | 16 | 40 | 40 | 16 | 8/8 |
| Exemples variables | 11 | 31 | 29 | 11 | 2/8 |
| Exemples et blocs variables | 8 | 27 | 24 | 8 | 1/8 |

Le candidat surpasse K10 de 80 couples, sans perte. Il en préserve 53 lorsque les exemples sont modifiables. Retirer ce droit fait perdre ces 53 et préserve les 80 autres. Restreindre la composition à une seule relation donne 9/160. Les cas où de simples expériences aboutissent malgré ce retrait sont conservés. Le calcul direct reproduit les commandes du candidat sur les 392 épisodes. Les deux programmes utilisent les mêmes transformations et la même procédure de révision.

- `wide-0`, cycle. Le candidat choisit A3, le retrait de la composition s'abstient. Sous butée les commandes communes avec K10 sont A3, A3, A3, A1, A1. K10 s'arrête après la cinquième. Le candidat utilise A2 deux fois et gagne. Le simple réessai prend huit gestes, un de plus. Le minimum du juge reste trois.
- `swap-1`, délai par valeur. Après A1 puis A1, la mesure du délai d'une autre valeur au même site fait préférer A2. La répétition de A1 aurait été productive. Le candidat se retrouve sans affectation compatible au bout de 31 gestes. Le réessai gagne en 18. Les sept pertes du candidat face à ce témoin concernent cette loi.
- `block-1`, butée. Au sixième geste le candidat sélectionne un autre terme par A3 et gagne en 24 gestes. Le nouvel essai A2 du témoin contribue à épuiser les mesures. Les deux gains du candidat face au réessai concernent des butées.

Sur les 27 échecs du candidat sous lois actives, 20 se terminent par un plafond de mesure et sept par l'absence de correspondance compatible. Les 22 échecs du réessai sont tous des plafonds de mesure. Le prochain essai doit donc contrôler deux problèmes séparés. La valeur conditionne-t-elle la durée ? Peut-on réduire les expériences redondantes par partage d'un effet entre supports, en maintenant une épreuve qui réfute ce partage et en conservant les budgets ?

## Contrôles et coûts

« G+ / G− » désignent gains et pertes du candidat local face à la ligne. « Local / autre » compte les gestes sur les seuls succès appariés des deux conditions, sur les deux vues. « Inerte » compte les gestes dépensés sur les 64 épisodes de contrôle sans effet. « Abst. » compte les quatre bases ambiguës sans action dans les deux vues. Les gestes et coûts totaux incluent ces contrôles.

| Condition | Bases /32 | Couples /160 | Vues discordantes | G+ | G− | Local | Autre | Inerte | Abst. | Gestes | Développements | Transitions | CPU (s) | p95 (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| prior | 0 | 53 | 0 | 80 | 0 | 632 | 632 | 96 | 4 | 1258 | 40010 | 9825558 | 16,55 | 20,986 |
| retain | 5 | 119 | 0 | 21 | 7 | 1758 | 1710 | 288 | 4 | 3094 | 104644 | 21787012 | 30,66 | 17,955 |
| exclude | 0 | 82 | 0 | 51 | 0 | 1316 | 1272 | 288 | 4 | 2716 | 93184 | 19351200 | 27,56 | 18,662 |
| repeat | 20 | 138 | 0 | 2 | 7 | 2144 | 2118 | 320 | 4 | 3240 | 116798 | 21376700 | 31,43 | 18,019 |
| infer | 19 | 133 | 0 | 0 | 0 | 2242 | 2258 | 320 | 4 | 3462 | 132284 | 22519736 | 33,02 | 17,444 |
| local | 19 | 133 | 0 | 0 | 0 | 2242 | 2242 | 320 | 4 | 3448 | 130842 | 22399780 | 32,34 | 17,102 |
| direct | 19 | 133 | 0 | 0 | 0 | 2242 | 2242 | 320 | 4 | 3448 | 130842 | 22399780 | 31,66 | 17,74 |
| onehop | 0 | 9 | 0 | 124 | 0 | 152 | 152 | 160 | 4 | 2364 | 44214 | 17693262 | 24,09 | 16,543 |
| rigid | 16 | 80 | 0 | 53 | 0 | 810 | 810 | 160 | 4 | 970 | 24294 | 9505996 | 13,50 | 20,135 |
| unbound | 0 | 0 | 0 | 133 | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 4860662 | 5,87 | 17,476 |
| specialist | 0 | 53 | 0 | 80 | 0 | 634 | 641 | 96 | 4 | 1211 | — | — | 11,98 | 10,672 |

Le candidat dépense 26 gestes de plus sur les succès communs avec le réessai. La dépense en présence de contrôles inertes passe de 96 à 320 face à K10. Aucun choix initial ne varie lorsque seule la loi cachée change. Sur 2 160 commandes d'édition avec retour mesurable, le candidat estime le délai 858 fois, dont 646 prévisions correctes. Le score reste celui des actes réalisés, pas celui d'une estimation de durée.

Médiane du candidat 6,832 ms et maximum 44,411 ms sur les occasions de décision. CPU par condition incluant l'installation, le recueil et le contrôle local des traces. Les temps de K par occasion couvrent proposition, engagement et retour. Le spécialiste historique a ses propres coûts et son propre calcul. Aucun avantage de vitesse déduit de ces mesures en parallèle. Largeur maximale du candidat 9 sur 32. Pics de processus de 463 668 puis 468 552 Kio, toutes conditions confondues. Les 11 conditions sont affectées à tour de rôle pour chaque combinaison.

## Lecture par base

Dans l'ordre, cycle, butée, délai uniforme, délai par position, délai par valeur. + exige les deux crédits, × indique l'échec. La dernière colonne donne les minima en gestes à dynamique connue. Les quatre cas ambigus sont tous restés sans commande.

| Base | K10 | Maintien seul | Réessai | Délai local | Spécialiste | Distances |
|---|---|---|---|---|---|---|
| wide-0 | +××+× | +×+++ | +++++ | +++++ | +××+× | 3 / 3 / 4 / 3 / 4 |
| wide-1 | +×××+ | +×+++ | +++++ | +++++ | +×××+ | 6 / 6 / 8 / 8 / 6 |
| wide-2 | +×××+ | +×+++ | +++++ | +++++ | +×××+ | 2 / 3 / 3 / 3 / 2 |
| wide-3 | +×××+ | +×+++ | +++++ | +++++ | +×××+ | 5 / 5 / 7 / 6 / 5 |
| wide-4 | ++××× | +++++ | +++++ | +++++ | ++××× | 1 / 1 / 2 / 2 / 2 |
| wide-5 | +××++ | +×+++ | +++++ | +++++ | +××++ | 5 / 6 / 7 / 5 / 5 |
| wide-6 | ++×++ | +++++ | +++++ | +++++ | ++×++ | 1 / 1 / 2 / 1 / 1 |
| wide-7 | +×××× | +×+++ | +++++ | +++++ | +×××× | 6 / 7 / 8 / 7 / 7 |
| zip-0 | ++×++ | +++++ | +++++ | +++++ | ++×++ | 1 / 1 / 2 / 1 / 1 |
| zip-1 | +×××× | +×+++ | +++++ | +++++ | +×××× | 4 / 4 / 6 / 5 / 5 |
| zip-2 | ++××+ | +++++ | +++++ | +++++ | ++××+ | 2 / 2 / 3 / 3 / 2 |
| zip-3 | +×××× | +×+++ | +++++ | +++++ | +×××× | 4 / 5 / 6 / 5 / 5 |
| zip-4 | +×××× | +×+++ | +++++ | +++++ | +×××× | 1 / 1 / 2 / 2 / 2 |
| zip-5 | +×××+ | +×+++ | +++++ | +++++ | +×××+ | 4 / 4 / 6 / 5 / 4 |
| zip-6 | +×××+ | +×+++ | +++++ | +++++ | +×××+ | 1 / 2 / 2 / 2 / 1 |
| zip-7 | +×××+ | +×+++ | +++++ | +++++ | +×××+ | 3 / 4 / 5 / 4 / 3 |
| swap-0 | +×××+ | +×+++ | +×+++ | +×+++ | +××+× | 3 / 3 / 4 / 3 / 3 |
| swap-1 | +×××× | +××++ | +××++ | +××+× | +×××× | 7 / 9 / 9 / 7 / 7 |
| swap-2 | +×××× | +×+++ | +++++ | +++++ | +×××× | 2 / 3 / 3 / 2 / 2 |
| swap-3 | +×××× | +×+++ | +×+++ | +×+++ | +×××× | 5 / 10 / 7 / 5 / 7 |
| swap-4 | +×××× | +×+++ | +++++ | ++++× | +×××× | 2 / 2 / 3 / 2 / 2 |
| swap-5 | +×××× | +××+× | +××+× | +××+× | +×××× | 6 / 10 / 8 / 7 / 6 |
| swap-6 | ++×+× | +++++ | +++++ | +++++ | ++×+× | 3 / 3 / 4 / 3 / 3 |
| swap-7 | +×××× | +××+× | ++×+× | ++×+× | +×××× | 4 / 7 / 6 / 4 / 5 |
| block-0 | +×××× | +××++ | ++×++ | ++×+× | +×××× | 4 / 8 / 6 / 4 / 5 |
| block-1 | +×××× | +×××+ | +×××+ | ++××× | +×××× | 6 / 6 / 8 / 7 / 8 |
| block-2 | +×××× | +×××+ | +×××+ | ++××× | +×××× | 7 / 9 / 9 / 7 / 8 |
| block-3 | +×××× | +××++ | +××++ | +××++ | +×××× | 6 / 9 / 8 / 7 / 7 |
| block-4 | +×××× | +××++ | +××++ | +××+× | +×××× | 5 / 9 / 7 / 6 / 6 |
| block-5 | +×××× | +××++ | ++×++ | ++×++ | +×××× | 6 / 6 / 8 / 6 / 7 |
| block-6 | +×××× | +×+++ | +++++ | +++++ | +×××× | 5 / 7 / 7 / 5 / 5 |
| block-7 | +×××× | +××++ | ++×++ | ++×+× | +×××× | 6 / 6 / 8 / 6 / 6 |

## Reproduction et niveau de preuve

Graine scellée `e07732b23d928a7e034129f3526f8e40e3260647524239b04e234f3974d2ab75`. Les deux séries indépendantes de processus ont les mêmes empreintes de choix et de réception, 4 312 épisodes et 25 211 gestes chacune. La seconde série ne double pas l'échantillon. Le code de collecte, l'hôte, la seconde vérification et les variantes sont au gel U819a. Pour répéter le même tirage, extraire la propriété `plan` de l'archive et la sauvegarder avec `save` du fichier `scripts/unified/harness.mjs` sous `origin.json.gz` dans un dossier extérieur vide, puis lancer `resume` avec ce dossier et 3 travailleurs sur le gel détaché propre. Les commandes suivantes vérifient la remise sans tirage.

```sh
node scripts/unified/correspondence-verdict.mjs
node --test --test-concurrency=2 tests/unified/correspondence-verdict.test.mjs tests/unified/correspondence-judge.test.mjs tests/unified/correspondence-world.test.mjs tests/unified/operation-window.test.mjs
```

18 tests. Les deux séries sont désormais exposées. Le mécanisme fournit un transfert expérimental de la réalisation d'une relation et de la révision après silence. La procédure est programmée. L'estimation de délai est acquise au sein de la partie. Aucun descendant n'est sauvegardé entre les mondes ici. Aucun gain indépendant sur le jury, aucune promotion.