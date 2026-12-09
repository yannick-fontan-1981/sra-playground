# SPOR — revue de clarté des propositions E et correction ciblée

La revue porte sur les **16 combinaisons observées de six critères**, à travers un représentant textuel de chaque combinaison et les continuations de lot 96/97/109/110. Les 103 choix sont reconstruits depuis les 121 commandes publiques C, à partir du niveau 1. Ce document ne les transforme pas en phrases qualifiées, ne prétend pas à un rejeu natif E et n’attribue aucune note E.

## Deux lacunes corrigées avant le gel

1. Après une livraison, le moteur efface `flow.pending` mais conserve le lot et ses sources encore inutilisées. Les phrases 96/97/109/110 perdaient alors le but de « current batch ». Un reçu diagnostique `batchOrigin` conserve maintenant la position et le contenu du mélange **avant** la commande qui a effectivement lancé le lot, avec ses deux références avant/après acquises. Il ne participe à aucun choix ni garde. Sans ce reçu, la phrase reste absente au lieu de reconstruire le but depuis un retour ultérieur.

2. Les 13 observations simultanées nommaient la région distante sans expliquer sa sélection. La raison et l’attente disent désormais qu’elle est plus avancée sur l’axe vers la sortie. Un changement pendant le même tour reste une possibilité, pas un transfert démontré. Cela couvre aussi les deux entrées de lot 94/107 dont la raison omettait auparavant complètement cette observation simultanée.

Les reçus de but pour 94/96/97 proviennent de l’action 93, ceux de 107/109/110 de l’action 106. Les quatre continuations après livraison ne réutilisent donc pas une hypothèse écrite après leur commande. Les coordonnées de mélange dans ces cas sont mesurées dans les vues, jamais codées pour le jeu.

## Comparaisons exactes

### Action 37, niveau 3

**Première proposition E**

The outlet at pixel (60, 21) became empty after the earlier click at pixel (54, 31) and the level advanced. The selected compartment at pixel (6, 18) contains orange material. SIC uses the control at pixel (8, 23) to check whether this material moves toward this outlet. The same turn may reveal a change in the other compartment at pixel (39, 49). The selected compartment and the other compartment at pixel (6, 33) have the same priority. SIC uses the uppermost compartment first.

**Après correction**

The outlet at pixel (60, 21) became empty after the earlier click at pixel (54, 31) and the level advanced. The selected compartment at pixel (6, 18) contains orange material. SIC uses the control at pixel (8, 23) to check whether this material moves toward this outlet. The other compartment at pixel (39, 49) is farther along the horizontal axis toward the outlet at pixel (60, 21). The same turn may reveal a change in the other compartment at pixel (39, 49). The selected compartment and the other compartment at pixel (6, 33) have the same priority. SIC uses the uppermost compartment first.

**Attente après correction**

Check whether the material of the selected compartment changes or the mark of the selected compartment changes. The other compartment at pixel (39, 49) is farther along the horizontal axis toward the outlet at pixel (60, 21). Check whether the material of the other compartment at pixel (39, 49) changes during the same turn.

### Action 96, niveau 6

**Première proposition E**

The selected compartment at pixel (6, 18) is an unused source for the current batch. SIC uses the control at pixel (8, 23) to supply this batch with orange material. The selected compartment and the other compartment at pixel (6, 33) have the same priority. SIC uses the uppermost compartment first.

**Après correction**

The current batch is a test of the recorded mixture at pixel (51, 24). The selected compartment at pixel (6, 18) is an unused source for the current batch. SIC uses the control at pixel (8, 23) to supply this batch with orange material. The selected compartment and the other compartment at pixel (6, 33) have the same priority. SIC uses the uppermost compartment first.

**Attente après correction**

Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the neighboring compartments respond.

## Revue des 16 combinaisons

| Critère / départage | Cas relu | Population | Limite de clarté ou conclusion |
| --- | ---: | ---: | --- |
| `compartment.available_input:row` | 16 | 10 | Objet, commande et départage haut/bas sont intelligibles. La priorité égale pourrait être liée plus directement aux deux matériaux disponibles. Le choix futur après un retour sans changement reste à lire dans le résultat natif. |
| `compartment.available_input:column` | 17 | 1 | Le choix à gauche est explicite et ne prétend pas améliorer physiquement le transfert. Le lecteur doit encore rapprocher trois coordonnées ; une localisation graphique aide mais ne remplace pas la phrase. |
| `compartment.available_input:priority` | 19 | 1 | La matière disponible est le vrai fait déterminant. Dire explicitement que l’autre compartiment est vide éviterait au lecteur d’inférer lui-même la différence. |
| `compartment.available_input:only` | 21 | 19 | Le but expérimental vers la sortie acquise est clair. L’absence d’autre candidat est attestée mais pas formulée ; le moment de contrôle devrait rester lié à l’image stabilisée dans le retour natif. |
| `compartment.marked_process:only` | 23 | 10 | Le marquage malgré l’absence de matériau motive clairement un essai. « no material pixels » et la répétition de « selected compartment » sont moins naturels que « empty » ; « neighboring compartments respond » laisse la réponse attendue assez large, conformément à une expérience ouverte. |
| `compartment.confirmed_outlet:only` | 28 | 4 | Meilleur cas : contenu, sortie antérieurement vidée, commande compatible et deux contrôles (vidange puis progrès) sont distincts. La phrase ne donne pas encore le numéro de l’action d’acquisition ; les références restent dans la preuve. |
| `compartment.available_input:downstream` | 30 | 31 | La comparaison sur l’axe horizontal est fidèle, y compris quand elle diffère d’une distance directe. « horizontal axis » est précis mais plus scolaire que « farther to the right toward the outlet » dans ce cas ; ne pas généraliser cette simplification sans examiner le signe de l’axe. |
| `compartment.confirmed_outlet:priority` | 32 | 7 | La préférence pour une sortie déjà réussie est reliée au retour acquis. Il faut conserver la différence entre une simple vidange et le progrès officiel, notamment pour les livraisons intermédiaires. |
| `compartment.concurrent_input:row` | 37 | 3 | Le correctif restitue pourquoi l’autre région est observée : elle est plus avancée vers la sortie. La possibilité d’un changement au même tour reste conditionnelle. Deux compartiments distincts appelés « other » sont distingués par leurs coordonnées, ce qui reste une charge de lecture. |
| `compartment.concurrent_input:priority` | 38 | 5 | Même correction de relation spatiale ; la région observée est ici aussi le candidat écarté. Le manque de matière de ce candidat, réel dans les faits, serait une explication plus directe de la préférence que « current rule ». |
| `compartment.concurrent_input:downstream` | 74 | 3 | La raison de regarder le compartiment distant et la règle de départage des entrées sont maintenant toutes deux présentes. Deux comparaisons sur le même axe allongent le paragraphe, sans constituer une preuve de transfert. |
| `compartment.aligned_mixture:priority` | 93 | 1 | Les trois couleurs, l’alignement et le choix de test sont visibles. Les points 3 contre 2 restent une politique de sélection, pas une loi physique ; le texte le dit. « processes this mixture » ne précise pas encore quel résultat ferait progresser la connaissance. |
| `compartment.unused_source:downstream` | 94 | 2 | Le mélange ayant lancé le lot reste nommé et lié au reçu acquis. La région à observer est désormais située par rapport à la sortie. La densité de coordonnées et les deux comparaisons spatiales restent une limite de clarté. |
| `compartment.unused_source:row` | 96 | 2 | La correction rend enfin le lot compréhensible en ouverture directe après la livraison : le mélange antérieur est nommé malgré pending effacé. Le retour futur doit encore expliquer ce qui reste à fournir et pourquoi continuer. |
| `compartment.unused_source:priority` | 97 | 2 | Le but acquis du lot est conservé et l’entrée encore inutilisée est nommée. La règle de préférence reste abstraite : une comparaison explicite avec une entrée hors de ce lot améliorerait la lecture sans prétendre connaître le transfert. |
| `compartment.aligned_mixture:only` | 106 | 2 | Le mélange et son contrôle sont identifiés, avec une incertitude honnête. Le test demeure large : ni une transformation précise ni la décision suivante ne sont connues au départ ; ne pas inventer ces éléments pour améliorer la prose. |

## Où ouvrir la preuve

Le fichier [`candidate-e-compartment-clarity-review.json.gz`](candidate-e-compartment-clarity-review.json.gz) conserve les 103 raisons et attentes recomposées, les faits source, les références connues avant commande, les 16 jugements éditoriaux et les emplacements exacts dans les archives C. Il garde les anciennes formulations uniquement pour comparaison de lisibilité.

- `records[].sourceLocations.executed` : archive, membre `candidate.jsonl.audit-events.jsonl`, offset en octets, taille et SHA256 de la ligne exécutée. Les choix proviennent de cette ligne, pas du texte hérité.
- `records[].choice.facts.batchOrigin` : mélange initial et couple avant/après qui l’a acquis ; `flowEvidence` relie les continuations réellement enregistrées.
- `records[].choice.facts.concurrent`, `selected.downstream` et `direction` : relation spatiale qui justifie la région surveillée. Les deux victoires initiales 14 et 28 supportent l’usage de cet axe.
- `records[].choice.facts.outletRefs` et `deliveryHistory` : observations acquises établissant la sortie et ses conditions de réutilisation.

## Vérification et limites

Les **10 tests ciblés passent** avec la grammaire E et le typecheck passe. Ils reconstruisent les 103 sélections sans changement d’action, cible, région, garde, état de lot ni préférence ; chaque référence de certificat est présente dans le registre réellement disponible avant la commande. Deux tests nouveaux vérifient le but conservé après livraison, le refus d’un reçu manquant ou futur sans modifier la commande, et la relation spatiale des 13 observations simultanées.

La relecture conserve des limites concrètes : paragraphes parfois denses, « current rule » abstrait, « processes this mixture » encore large, régions voisines à examiner peu spécifiées et absence d’un résultat composé dans ce lot. Le passage vers la décision suivante doit être relu sur le reçu natif E. La sortie et ses contrôles sont les cas les plus directement compréhensibles ; les sources de lot et les comparaisons multiples demandent davantage de contexte. Aucune de ces limites n’est cachée par une bonne moyenne numérique.

Ce correctif ne touche pas à `reasoning-english.ts` ni au registre d’admission. Le coordinateur doit rejouer SPOR depuis L1 sur le SHA combiné propre et conserver la continuité officielle avant intégration. La note historique C reste inchangée ; la note E attend ces phrases natives.
