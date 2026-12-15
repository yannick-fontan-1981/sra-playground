# RS-11H · Comment répartir les prises entre deux porteurs ?

Le [parcours natif](HDL3.json) depuis L1 passe trois niveaux en 130 gestes, sans Undo ni Reset. L1 et L2 gardent leurs 29 et 49 gestes. L3 ajoute 52 gestes en 23 plans. Le jeu reste inchangé. Les [observations](HDL3.observations.gz) permettent de contrôler les décisions indépendamment des rejouages.

## Du contour à la décision

1. Le lecteur sépare les creux visibles par face, retrouve les porteurs de même apparence et relève la forme de leur extrémité. Une forme masquée ou ambiguë empêche la validation du contact.
2. Inner Voice confronte les rôles à remplir ensemble aux prises disponibles. C07 et C14 relient les critères au même objectif. C28 vérifie les préalables. P18 exclut le double emploi d’un acteur. Le [contrôle](verify.json) retrouve deux affectations pour deux offres interchangeables, une quand un rôle est imposé et aucune quand les deux rôles réclament le même porteur unique. La vérification C28 est partagée avec la composition des poignées.
3. La projection vérifie les raccords et les obstacles. Au geste 9 de L3, GSR sélectionne le deuxième porteur. Au geste 12 il essaie Espace. Au geste 24 les deux porteurs transmettent ensemble le mouvement. Aux gestes 37 et 38, il observe la rotation des trois objets. Les gestes 48 à 52 terminent le transport commun.
4. Le [contrôle des preuves](verify.mjs) retrouve la relation mesurée dès L1 et réutilisée aux gestes 5, 24 et 48. Masquer un raccord bloque la validation. L’hypothèse que chaque prise identifiée dans une configuration multiple requiert son propre porteur reste à éprouver avec des prises facultatives.

## Quelles hypothèses modifient effectivement le raisonnement ?

Sur les mêmes observations de L3, [impact.mjs](impact.mjs) retire à tour de rôle une condition pendant une planification ou une lecture du résultat. La suite repart toujours de l’état réel. Les [résultats](impact.json) mesurent la première divergence et les différences locales. Ils ne donnent aucun score de partie sans chaque règle.

| Retrait | Premier effet observé |
| --- | --- |
| C01 ou P18 | L’agent propose une sélection dès le départ au lieu du déplacement. |
| C13, C24 ou P24 | La proposition de contact au geste 4 disparaît. |
| C11 ou P26 | La validation du résultat de ce contact est suspendue. |
| C22 | La première série de transports disparaît au geste 5. |
| C21, C27 ou C28 | La sélection du deuxième porteur au geste 9 disparaît. |
| C09 | L’essai d’Espace au geste 12 disparaît. |
| C07 ou C14 | La préparation de l’engagement commun au geste 13 disparaît. |
| Transfert de preuve EBG | Les prévisions de quatre et cinq gestes se réduisent à une commande aux gestes 5 et 48. La première direction reste identique. |

Onze cohérences sur les 28 examinées ont un effet local. Parmi cinq principes examinés sur ce parcours, P18, P24 et P26 ont un effet. Aucun effet local établi pour P29 et P30 ici. Aucun nouveau taux global sur les 32 principes.

## Quand annuler une rotation ?

Après une rotation mesurée, le moteur compare les coûts pour placer la **même charge au même endroit**. Il exige deux projections comparables et une preuve vérifiable. Le retour au départ suppose que l’image antérieure était celle de l’entrée. Sur L3, [le calcul reconstitué](verify.json) préfère continuer aux gestes 37 et 38, avec respectivement 15 et 14 gestes projetés contre 17 et 16 via Undo.

[recovery.mjs](recovery.mjs) instrumente [un détour](detour.mjs) séparé. Après le geste 11 de L2, le diagnostic ajoute Espace à la place du déplacement prévu. Le contrôleur choisit Undo, le jeu exécute l’annulation et l’agent vérifie l’image restaurée. Il conserve la relation mesurée sur la rotation, écarte les positions déplacées et repropose le déplacement initial. Une image différente ou une autre époque de niveau empêchent la reprise.

| Option après le détour | Coût projeté |
| --- | --- |
| Continuer | 12 |
| Finir le tour | 11 |
| Undo puis reprise | 9 |
| Reset | Écarté car hors entrée |

[Sans C17 ou P27](recovery.json), le tour devient préférable. Sans C24, aucune décision n’est justifiée. Sans P07, le transfert de la relation échoue. Le tour est une estimation de repli. Le test s’arrête à la nouvelle proposition après Undo. Aucune annulation spontanée ni réussite avec Reset n’est démontrée.

## Transfert et limites

Les [trois variantes](transfers.json) de L3 passent en 53, 51 et 53 gestes. Le [lecteur](transfer.mjs) repart de la mémoire de L2, avec rotation du champ de vision, couleurs permutées, positions de départ variées et une prise de forme différente dans deux variantes. Ces essais restent dans la même famille.

Sur [six vues archivées de SS05](outside.json), la [même attribution de rôles](outside.mjs) retrouve deux affectations possibles avec deux poids libres, zéro après la perte de l’un d’eux. Ce contrôle vérifie la disponibilité des ressources. Il ne vérifie ni les trajets ni un gain supplémentaire sur SS05. Aucun changement du Resolution Summary dans cette étape.

Sur [HDL3 L4](next.json), le [diagnostic](next.mjs) reprend la mémoire de L3. Après deux séries de transports, au geste 26 le lecteur prévoit une transformation de prise et ne reconnaît pas le résultat d’Espace. Le nom de l’événement est relevé uniquement pour le diagnostic. RS-11I doit départager les mécanismes à partir des pixels observés et invalider les suites devenues fausses.

Les scripts se lancent depuis la racine avec Node 24 et le chemin de chaque fichier, au commit du rapport. Les diagnostics sur archive ne relancent aucune partie. Les variantes, le détour et le préfixe L4 sont des expériences distinctes.

## Livraison

Les 20 lots de la [campagne de développement](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49635744111) ont couvert une fenêtre de 8 min 53 s hors inventaire et contrôle final. Les [35 traces](compare.json) sont identiques à la référence RS-11G, soit 244 crédits en 11 162 gestes, dont SS10 en 8 niveaux et 562 gestes, SS11 en 8 et 325, PRSM en 6 et 26. La continuité réutilise 31 parties et en démarre zéro. [compare.mjs](compare.mjs) compare les reçus Git aux reçus de référence. HDL3 est mesuré séparément. La comparaison ne couvre pas les 111 jeux.
