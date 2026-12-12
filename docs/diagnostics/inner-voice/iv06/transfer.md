# Que reste-t-il après effacement ?

La réponse testée est une condition de validité. Dans [Prismes](prsm.md), le contraste entre une séparation sans mesure connue et un échec après une mesure donne [un littéral](prsm-rule.json), `empty = true`. Après sortie du processus, l'évaluateur démarre des processus neufs. Le seul apport de PRSM dans chacun est un littéral ou son absence. Ni les anciennes preuves, ni les boutons, ni les valeurs, ni une partie du jeu ne sont chargés. Chaque cas recrée ses propres faits. Les réponses attendues et les retours possibles sont lus par le correcteur après le choix. L'entrée du sous-processus de décision ne contient que les images des expériences, leurs commandes locales, la nouvelle image et les deux options, sans nom d'univers.

[Gel GitHub](https://github.com/yannick-fontan-1981/sra-playground/commit/9a996bf732e2af4186acc12460d9392082a4c11d) · [Réserve consommée](reserve.json) · [Extraction et comparaison](transfer.mjs) · [Décisions](transfer.json)

## Ce qui a changé

Les deux familles construites ont chacune 24 cas. Dans Weir, chaque forme compte six pixels. Dans Loom, elle en compte neuf. Les fonds, positions et palettes changent ainsi que les commandes. L'extracteur retrouve le fond majoritaire, deux composantes connexes, leur forme à translation près et l'égalité de leur teinte. Des images incomplètes ou ambiguës suspendent l'attribution. La convention de ces bancs assimile la persistance d'une séparation à une mesure acquise. Cette interprétation est donnée au système. La reconnaissance de la séparation et sa chronologie sont calculées.

| Condition | Décisions conformes sur 48 | Propositions de second choix exécutées | Suspensions exécutées | Séparations nouvelles |
| --- | ---: | ---: | ---: | ---: |
| Référence, chaque retrait, retour arrière | 24 | 0 | 12 | 12 |
| Observation seule | 48 proposées | 0 | 12 | 12 |
| Littéral appris, restauration et restitution masquée | 48 | 10 | 18 | 18 |
| Portée large | 42 | 14 | 20 | 22 |
| Condition inversée | 22 | 2 | 12 | 14 |

Sur chaque famille, neuf préférences, six retours au premier choix et neuf suspensions. Cinq préférences changent effectivement de commande, toutes suivies d'une séparation sur le retour fourni. Trois suspensions supplémentaires évitent une action. Une préférence peut confirmer ce que l'hôte aurait fait de toute façon. Les 44 paires de même longueur, vue et options avec commandes attendues opposées se recoupent. Ce ne sont pas 44 réplications indépendantes.

La règle large produit **davantage de séparations brutes** et six erreurs de portée. Une séparation hors de la demande ne compte pas comme une meilleure décision selon ce contrat. Le résultat dépend de ce critère. Aucun de ces compteurs n'est un score de jeu. Le témoin passif compare la proposition au contrat mais renvoie le geste de base à l'hôte. Le mode masqué a une portée faible dans ces deux mondes, car la fonction de décision ne génère aucun texte. Les essais avec véritable restitution masquée sont ceux des jeux natifs.

## Histoires à lire ensemble

- **Weir-01 et Weir-02.** Une seule expérience antérieure, même commande *sluice*, même image finale. Dans le premier cas, les deux formes se séparent pendant l'essai. La préférence pour *sluice* déplace le premier choix. Dans le second, elles restent ensemble. Le premier choix *reed* est conservé.
- **Loom-03 et Loom-19.** Deux expériences chacune, même vue. Dans Loom-03 c'est *press/6* qui a séparé les formes. Dans Loom-19 c'est *press/4*. Les deux préférences sont différentes. Seule celle de Loom-03 modifie le choix par défaut.
- **Weir-16.** Deux essais de *reed* dans la même portée donnent des réponses opposées. Le contrôleur suspend la préférence et l'action. Il n'existe aucune ligne Observed pour cette suspension.

**Limite causale.** Retirer un des deux exemples ou son étiquette positive à l'apprentissage supprime la règle, donc la priorité dans les deux bancs. La comparaison avec le littéral inverse éprouve aussi sa valeur. Le vocabulaire, l'éligibilité et la relation entre une séparation et une mesure ont été fournis. Les deux univers ont un même contrat de décision et un même adaptateur. C'est un transfert de portée sur observations inédites, sous une correspondance imposée. Aucune autre famille native du catalogue n'a appris à établir seule cette correspondance. La réserve a été préparée indépendamment avec les conventions connues et ouverte une fois après le gel. Toute nouvelle qualification devra employer de nouveaux cas.
