# ZIPP · pourquoi ce voisin est-il écarté ?

Le [rejeu depuis L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553431672/job/149176195524) termine les six niveaux en 101 actions. Le nouveau texte explique 22 refus en nommant les connexions qui imposent ce choix. La [matrice complète](ZIPP-native-review-6568ecba.json.gz) donne les 303 verdicts et leurs preuves. Elle reprend les 281 champs identiques après contrôle de la [revue f12a6fb9](ZIPP-native-review-f12a6fb9.md).

| Champ | Blanc proposé | Orange | Écart |
| --- | ---: | ---: | --- |
| Why | 100 | 1 | 22 propositions de blanc supplémentaires. Seule A24 reste ouverte. |
| Check | 100 | 1 | Les deux bornes et les liens antérieurs restent à vérifier. A24 décrit encore le mouvement d’une pièce. |
| Observed | 0 | 101 | Ni le décompte des pixels ni le seul niveau gagné ne racontent le lien mesuré. |

**4,0/5 pour A1–101** selon la [grille du dépôt](../../sic-choice-rationale-109/explainability-rubric.md). La clarté vaut 3,5. Les deux extrémités sont explicites malgré des phrases longues et une répétition du test. La fidélité vaut 4. Le texte relie l’exclusion à un fait antérieur et conserve le caractère expérimental du modèle. L’enchaînement vaut 3,5. Le motif d’une exclusion se suit sur les continuations. Le résultat laisse encore au lecteur le soin de retrouver le segment. L’utilité des preuves vaut 4. Les vingt-deux motifs sont retrouvés jusqu’au tour qui retire le lien. La couverture mécanique vaut 5 pour 45 moments complets sur 45. Ces verdicts n’activent pas le registre commun.

## Où regarder dans Playground

A indique le numéro global. Les paires de cases indiquent (ligne, colonne) à partir de un. La [note initiale](ZIPP-native-review-f12a6fb9.md) donne le déroulé des six niveaux.

**L1 A1, locale 1.** L’héritage dit « The current passage model rules out the other neighboring clicks. » Le composé donne la raison du premier pas vers la droite. « The current model requires 1 remaining connection from row 1, column 1 to row 1, column 2. A click at row 2, column 1 would require an additional connection. » Le calcul exige un seul lien au départ. Il impose le lien horizontal au tour 0 et écarte la descente au tour 1. Le Check donne les deux bornes. Le retour public confirme le nouveau tracé au pixel brut (24, 12). Seul Observed reste orange.

**L2 A10 et A13, locales 2 et 5.** La case (3, 2) requiert les deux voisins verticaux (2, 2) et (4, 2). À A10, la visiter depuis la gauche demanderait une troisième liaison. À A13, le tracé y arrive du haut. Descendre préserve le second lien. Le geste est différent, les deux bornes imposées sont les mêmes.

**L6 A80–83, locales 3–6.** À A82, l’héritage dit « Choosing row 4, column 5 keeps a route through all 20 unvisited cells, with the marked endpoint last. » Le composé précise « The current model requires 2 connections from row 4, column 4 to row 4, column 3 and row 4, column 5. A click at row 3, column 4 would require an additional connection. » La mesure de A81 confirme l’entrée. Le calcul de A80 impose les deux liens de (4, 4). Le second mène à droite. A83 repousse l’arrivée en (5, 5) pour laisser dix-huit autres cases à visiter.

Les Why modifiés sont A1, A10, A13, A15, A17, A19, A25, A28, A30, A32, A39, A41, A55, A72, A79–82, A84, A86, A90 et A92. Les trois tests privés `tests/sic-trace-forced-clarity.test.ts` couvrent le départ, les deux extrémités possibles sur une continuation et le refus d’un témoin incomplet, étranger, contradictoire ou tardif.

## Contrôles et intégration commune

Le module privé `choice-trace-coverage-rationale.ts` est le blob `22c054e52bd868c05cc9f4f7b0f692fae08f2335` sur `6568ecba126890753873a2e692d428cbcb946483`. L’appelant et le calcul des contraintes gardent leurs blobs antérieurs. Le rejeu passe TypeScript, les tests et les quatre comparaisons avec F. Le ZIP de l’artefact `16409736225` mesure 52 381 684 octets. Son SHA-256 recalculé est `ade0338e24ad4fc6e30bd4fae7af844046b9c9f74becc76a8d881e9d7f59883a`.

Les commandes, les faits, les preuves, les références de continuation, l’héritage et les 202 observations publiques restent identiques sans normalisation. Les quatre planches de contrôle sont identiques. La mesure sur les 95 extensions ordinaires et les six animations de fin confirme chaque segment. Les 101 empreintes de lignes, les 606 empreintes de textes et les 100 raccords sont vérifiés. Sur les 22 Why relus, seule la justification du refus change.

Prochaine action commune, ouvrir L2 A9 puis L3 A24–25, locales 1 puis 1–2. Le témoin antérieur et le clic actuel ont deux positions distinctes. La mesure publique à A24 donne le premier segment de L3 alors que le contrôle partagé n’a pas de verdict. Pour Observed, confronter aussi L5 A69, locale 16, puis L6 A101, locale 24. Sans image du dernier segment, le test doit conserver le seul progrès officiel.
