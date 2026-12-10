# MEMO — préparation du producteur propre

Source lue : main `966661d1a2537918c5bb9be20f980efafdabd2ef`, occurrence-recall.ts blob `59ed12ec8f1ad1ef435378cadef447c7a10859e8`. Les 60 actions F ont été lues dans l'ordre, dix par niveau. Note F 1,7/5 échantillonnée, non actualisée avant rejeu.

Ruptures : A7 puis A13 et A60 disent « other piece » sans distinguer la pièce non cliquée du plateau précédent ; A33 premier essai sous rotation ; A41 nouvel étalonnage à plus grande taille ; A42–43 essai de changement de taille ; A44 et suivantes réutilisation. Les Observed génériques perdent le segment exact et les règles réfutées : ils restent orange.

Le producteur propre conserve la clé exacte de la relation utilisée, le vrai nombre de figures visibles, la pièce choisie et un exemple correspondant dans le contexte déjà retenu. Il ajoute à la mémoire seulement la référence de l'observation antérieure pour citer la pièce non sélectionnée. Aucun apprentissage, classement, commande ou test de réussite n'est modifié. L'entrée exportée chooseVisibleOccurrence conserve son composeur commun.

Exemple construit de test : « The shape … matches the appearance of the other piece » devient « SIC did not select the red piece of the earlier board at pixel (31, 21). The shape of the cyan piece at pixel (21, 48) matches the shape of the red piece of the earlier board at pixel (31, 21). » Les coordonnées de la référence sont synthétiques dans ce test ; les exemples natifs seront remplacés par ceux du reçu.

Check nomme un seul indicateur changeant de couleur, le maintien des autres, puis le contrôle conditionnel du compteur officiel. Les essais rotation/taille restent des tests ; la possibilité autorisée par une règle n'est pas confondue avec un retour déjà vérifié pour cette transformation.

Cinq contre-exemples locaux passent : référence non cliquée, essai de rotation, transfert à grande taille, contrôle des segments, capture avant action. Statut : pas encore rejoué, aucune note ou admission nouvelle. Prochaine action : série MEMO/RE86/RECR/SELE depuis L1 ; vérifier les 60 commandes puis relire chaque champ et les images décisives.
