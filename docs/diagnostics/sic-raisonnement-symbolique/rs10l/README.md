# RS-10L · Garder un accès malgré l’échec d’une mesure

[Protocole](PROTOCOLE.md) · [Calcul](../../../../src/sic/inner-voice-port-evidence.ts) · [Raccordement](../../../../src/sic/measure-and-match.ts) · [Mesures](parcours.json) · [Traces](temoins.json.gz) · [Vérification](verify.mjs)

**PRSM depuis L1 garde ses six crédits en 26 gestes contre 28 en [10K](../rs10k/README.md).** Le L5 passe de sept à cinq gestes. La nouvelle préférence est fondée sur une réfutation locale et le transfert de rôle utilise maintenant le calcul commun. La préparation graphique reste propre aux interfaces à lecteurs. PRSM est un complément hors des 111 jeux de [10G](../rs10g/README.md).

## Ce que change la distinction des deux effets

- Au geste 17, le lecteur reconnu sépare les connexions. La source interrogée ne fournit aucune lecture vérifiée. **P26** avait deux prédictions à contrôler. Il réfute la lecture et retient la séparation.
- Aux gestes 18 et 19, deux essais de même gain sont possibles. Les alternatives couvrent d’abord des sources différentes, puis la même source restante. Le lecteur qui avait échoué sur cette source cède sa place. Les deux acquisitions sont vérifiées. Une réfutation locale ne retire aucune commande. Le choix pourrait reprendre ce lecteur s’il était le seul utile.
- Au geste 22, premier geste du L6, **P08** réutilise l’effet du 17, malgré l’absence de mesure au 17. **C11** permet d’envisager que l’intervention soit à l’origine de la séparation. Le schéma appris exige que la commande expose la marque, vise une source et que les connexions convergent vers celle-ci. **C01** exige une seule marque correspondante. Les points et valeurs précédents expirent. **C24** exige l’observation initiale et son retour. Le rôle rappelé autorise un nouvel essai. Il ne prouve aucune réussite future.
- Sur le miroir au geste 1, la mesure est vérifiée et les deux connexions restent groupées. Le choix du geste 2 conserve la mesure et change de lecteur pour ouvrir l’accès. Les deux types de démenti s’observent dans la même partie.
- Quand la réfutation départage, le motif du choix compose des propositions grammaticales à partir du contrôle observé, de la propriété réfutée, de la source et du nouvel essai. Les autres formulations historiques de cette interface subsistent. Aucun taux global de verbalisation dynamique n’en est déduit.

## Mesures indépendantes depuis le premier niveau

| Vue et intervention | Gestes L1 à L6 | Total | Premier écart avec le moteur actif de cette vue |
|---|---|---:|---|
| Ordinaire | 4, 4, 4, 4, 5, 5 | 26 | — |
| Sans départage par réfutation | 4, 4, 4, 4, 7, 5 | 28 | 18 |
| Sans rappel de rôle | 4, 4, 5, 5, 5, 6 | 29 | 9 |
| Sans les deux | 4, 4, 6, 6, 7, 6 | 33 | 9 |
| Miroir et palette décalée | 5, 4, 4, 4, 5, 5 | 27 | — |
| Axes échangés et palette décalée | 4, 4, 4, 4, 5, 5 | 26 | — |
| Miroir sans départage | 6, 4, 4, 4, 5, 7 | 30 | 2 |
| Miroir sans rappel | 5, 5, 4, 4, 6, 5 | 29 | 6 |

Avec le départage coupé, les gestes et images avant commande reproduisent [10K](../rs10k/temoins.json.gz) sur la vue ordinaire et le miroir. Les axes échangés passent de 28 à 26 gestes, premier écart au 18. Avec la préférence activée, supprimer le transfert coûte trois gestes sur la vue ordinaire, deux sur le miroir. La version 10K possédait déjà un rappel spécifique. La différence de trois gestes mesure la contribution du rappel dans le moteur actuel. Elle ne s’ajoute pas au gain historique de deux gestes. La suppression des deux mécanismes coûte sept gestes, illustration de leur interaction.

## Portée et contrôle

Le [contrôle hors jeu](verify.mjs) vérifie 228 commandes, 186 jugements, 48 acquisitions de rôle, 25 rappels et 15 départages. Il reconstruit les liens depuis chaque image, contrôle le choix, les retours et la continuité, puis retire séparément les deux racines de chaque utilisation. Les 80 retraits suspendent la préférence. Retirer C11 empêche la formation du rôle tout en préservant les observations. Retirer C01 ou C24 empêche le rappel. Ces expériences locales complètent les huit parties, elles ne comptent pour aucun crédit supplémentaire.

Le [test des lecteurs déplacés](../../../../tests/sic-linked-displays-transfer.test.ts) exerce également une autre interface. Les [contre-épreuves](../../../../tests/sic-inner-voice-port-evidence.test.ts) vérifient les identités ambiguës, les effets indéterminés, les changements de source et les corrections locales. Les trois vues viennent du même jeu. Il reste à établir un gain spontané sur une autre famille.

- Moteur `cb49ec3e6c4cff9eefcaee942cf0ae2f18abb020`. Une seule session par vue et intervention, une commande par décision. Le [collecteur](observer.mjs) conserve les données des choix et des retours, sans changer le reste de la résolution. Les deux retraits laissent la production des mesures et des schémas active.
- Vérification depuis la racine avec `node docs/diagnostics/sic-raisonnement-symbolique/rs10l/verify.mjs`. Les données locales d’origine peuvent être comprimées à nouveau par `archive.mjs .sic-iv08` à partir des fichiers des huit essais.
- 15 contrôles de l’interface, 1 176 tests ciblés dans 209 fichiers, typage, ancienne preuve de 10K et continuité des 202 niveaux archivés. Ces ensembles peuvent se recouvrir. Aucun nouveau passage de la campagne de 111 jeux.
