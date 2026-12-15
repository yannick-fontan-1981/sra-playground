# RS-09M · Peut-on échanger un détour contre du temps sur place ?

## Avant de modifier la sélection

Le [lecteur de l’archive](lecteur.mjs) expose la géométrie de la stratégie et les 14 commandes chronométrées de la [campagne conservée](../../../../public/sic-lot-1-review/campaign-2/EVAS-source-proof.json.gz). [La relecture avant modification](avant.mjs) exige le même clic et le même trajet et cherche indépendamment les chevauchements de pixels prévus. Elle confronte chaque départ au clic direct et à toutes les attentes entières de la première période. Les retours futurs servent ici à choisir les expériences. Ils ne peuvent pas entrer dans une décision du moteur.

- Aux gestes 35 et 61 la route exécutée traverse à nouveau le point de départ après 80 instants. Dans les deux cas le trajet restant est exactement celui que produirait alors un clic direct. Le retour a lieu pendant une animation. Le joueur ne décide rien au passage.
- Au geste 35 de L4, partir directement recouvre une case signalée après quatre instants, à 252. Attendre sur place pendant 80 instants rencontre la première incompatibilité à 290. La trajectoire retenue approche une autre case puis rejoint le but en deux commandes.
- Au geste 61 de L5, le premier recouvrement du trajet direct est à 228. Quatre attentes de 20 puis le trajet direct conviennent. Le parcours retenu se termine en trois clics avec la même date d’arrivée. Voir les [14 relevés](avant.json).

## Rôle, décision et réfutation

**P21** cherche une suite admissible au moindre nombre de commandes. Conserver les états non temporels nécessaires, l’instant de départ, la durée de chaque commande et la phase d’arrivée. Éprouver le déplacement, le détour et l’attente autorisée sur les mêmes conditions. Ne donner aucun pouvoir de décision à une position intermédiaire. Pour établir une substitution par des attentes complètes, prouver le même trajet résiduel, la même durée, le maintien pendant toute l’attente et le budget disponible.

**P22** contraint l’intégralité de la durée. Une position terminale libre ne suffit pas si l’empreinte rencontre une incompatibilité en chemin. Modifier une seule date, retirer une commande, invalider une seule étape intermédiaire, substituer un état qui a perdu une ressource et transformer les déplacements et la palette.

**C12** requiert deux successions effectivement mesurées. [07S](../rs07s/README.md) ne les trouve pas aux départs immédiats. Une prévision de cycle compatible avec un préfixe incomplet ne peut les remplacer. Une contradiction sur un retour réel doit invalider la prévision. Vérifier les fenêtres dans le moteur actif depuis L1 et comparer à la trace figée. Réutiliser le jeu de contrôles de [09L](../rs09l/README.md) pour le trajet à durée unitaire.
