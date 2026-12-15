# RS-09H · Un appui qui permet le suivant

[Protocole préalable](PROTOCOLE.md) · [Entrée](entree.json) · [Parcours actif](parcours.json) · [Variantes](variantes.json) · [Contrôles](verifier.mjs)

**SS10 est crédité du L1 au L8 en 563 gestes par SIC actif.** Révision `4eb1be70bf7ae8d0986bc16c4a67c92f41497345`, banc natif, un travailleur et une mémoire continue. Le [pilote](../rs04/ss10/README.md) avait déjà obtenu ce crédit. Les 409 premières commandes et la réinitialisation du L4 reprennent exactement les tickets et retours de [G](../rs09g/README.md). Le L8 prend 153 gestes, soit 128 déplacements et 25 sélections. La recherche ne fournit pas de suite à 150. Son caractère borné laisse ouverte l’existence d’un autre chemin dans ce budget.

| Niveau | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gestes, remise à zéro incluse | 73 | 61 | 62 | 41 | 18 | 73 | 82 | **153** |

Le suivi par meilleure version documentée atteint **30 des 31 crédits de référence**. Le bilan figé des sept jeux reste à 29 sur 31. La seule partie rejouée ici est SS10. La campagne des 111 jeux et le site restent inchangés.

## Pourquoi un détour devient utile

Au L8, les signes de traction, de poussée et de transformation d’une charge en appui sont repris des révisions 16, 168 et 44. La dernière observation du L7 confirme les deux rôles. Les commandes directionnelles et les formes sont contrôlées à nouveau. Le premier ticket du L8 contient ces références. C04 présuppose la conservation de la somme des charges et des appuis. C21 envisage l’usage d’un résultat intermédiaire. C28 recherche comment obtenir le sol manquant. L’essai de proximité par la gauche laisse place à un mouvement vers le haut. Ces questions guident un calcul de construction, elles ne prouvent aucune loi du terrain.

| Dépôt confirmé au geste | Charges restantes | Cases encore nécessaires pour marcher, avant puis après | Dépôt suivant devenu possible dans le modèle simplifié |
| ---: | ---: | --- | --- |
| 17 | 4 | 3 → 3 | oui |
| 35 | 3 | 3 → 3 | oui |
| 58 | 2 | 3 → 2 | oui |
| 98 | 1 | 2 → 1 | oui |
| 145 | 0 | 1 → 0 | arrivée |

L’[ordre des dépôts](../../../../src/sic/relay-construction-order.ts) vient d’une approximation qui suit une charge et le côté où le constructeur peut se tenir. Elle peut réutiliser une charge et néglige l’approche du second acteur. Elle fusionne les configurations de terrain équivalentes pour la marche. Sur cette scène, 1 194 configurations examinées donnent une proposition. En interdisant chaque emplacement séparément, ce calcul n’en trouve plus. Cette expérience porte sur le modèle. Les deux premiers dépôts ouvrent chacun un nouvel emplacement sans diminuer la distance à pied.

Le [calcul de coûts](../../../../src/sic/relay-placement-costs.ts) classe les actions en tenant compte de l’acteur sélectionné. Les 347 610 configurations simplifiées ne fournissent aucune commande directement. La [recherche commune](../../../../src/sic/relay-requirements.ts) vérifie ensuite les positions des deux acteurs et de toutes les charges. Le [contrôle des retours](../../../../src/sic/relay-construction.ts) abandonne la proposition si le stock, la position ou la référence contredit la prévision. La poussée de plusieurs éléments reste une possibilité à vérifier à chaque retour.

## Ce que les contrôles permettent de conclure

- Les cinq surfaces apparaissent à la place du milieu attendu. Chaque reçu figure dans le préfixe suivant. 153 retours, 57 décisions, au plus 16 commandes réellement délivrées par préfixe, aucun écart. [Le contrôle](verifier.mjs) vérifie aussi le cas où une offre plus longue est découpée.
- Sur le même modèle et à limites identiques (24 000 développements, largeur 128), la priorité au nombre de cases à créer pour la marche est tronquée sans témoin après 20 042 développements. La construction en utilise 18 986 et trouve une suite. Le contrôle compare un ensemble de changements, sans isoler la contribution de chaque composant.
- Le reflet horizontal et la rotation d’un quart de tour avec permutation des couleurs et des commandes donnent chacun 153 gestes en projection. La rotation donne une séquence différente, avec les mêmes dépôts transformés. Ce sont des transformations de la même scène.
- [Quatorze retraits et perturbations](variantes.mjs) suspendent la proposition, y compris le retrait de C04, C21 ou C28. Ils montrent une dépendance de la proposition au contrat. Le comportement de remplacement et le crédit sans chaque question restent à mesurer. La parité avec le pilote est suffisante pour retenir le calcul commun.
- Sur un [petit terrain indépendant](../../../../tests/sic-relay-construction.test.ts), deux livraisons donnent dix et douze gestes. Le choix reste dix en inversant les charges. Contrôle exhaustif du coût de marche sur 729 petits terrains. Le typage et 177 tests passent. Les 27 archives de continuité couvrant 182 niveaux de 28 jeux ont été relues sans nouvelle exécution.
- La distance en sol manquant est partagée avec SS15. L’interprétation de l’étape intermédiaire P12 reste à généraliser. Le lecteur géométrique et la construction sont bornés à deux acteurs aux rôles de poussée et de traction, deux destinations et un milieu sans obstacle commandé. Aucun ajout de phrase composée au Resolution Summary.

Pour vérifier le dossier, exécuter `node verifier.mjs` dans ce répertoire. `node variantes.mjs` utilise l’entrée conservée. Avec les archives locales de G et H, `node verifier.mjs <dossier-G> <dossier-H>` rapproche à nouveau les tickets, les images et les observations. La session initiale a pris 4 min 07 s avec collecte locale, de 23 h 48 min 11 s à 23 h 52 min 19 s à São Paulo le 14 décembre.

**Priorité · RS-09I** · Retrouver SS13 L5 depuis L1. Reconnaître un acteur masqué par une commande, choisir un essai qui départage les prévisions sur une sortie inconnue, puis vérifier sa relève par une charge et le passage. Contrôler les 280 gestes préalables et la référence de 38 au L5. Évaluer le coût des retours sans information nouvelle.
