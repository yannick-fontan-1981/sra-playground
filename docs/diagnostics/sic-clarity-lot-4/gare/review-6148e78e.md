# GARE — revue chronologique de la source 6148e78e

Source : `6148e78ed7574c5b6a00d4ff17d9d289f8783249`. Run `48466933820`, job `148881220470`.
**56 actions lues dans l'ordre, trois champs comparés séparément, 42 triptyques natifs examinés.**
Aucune admission blanche ni règle commune modifiée. Les 168 champs gardent l'hérité en orange.

## Résultat vérifié

Six niveaux terminés depuis L1 en 56 actions, sans reset/undo, un worker.
Empreinte et six préfixes identiques à F. La différence brute `sameEffects=false`
est conservée : l'audit parent l'attribue à 25 longueurs de preuve (index 9), sans différence aux indices 0–8.
40 Why et 40 Check composés nouveaux ; les 16 décisions L1–L2 restent à produire dans la famille commune.
Aucun certificat invalide, futur, étranger ou non traçable dans le reçu.

## Note du périmètre relu : 2,8/5

Clarté 2 ; fidélité 2,5 ; continuité 1,5 ; preuve 4 ; couverture décisive mécanique 4,1.
Moyenne arrondie : 2,8. Le 4,1 représente 19/23 moments dotés de contenu,
pas une admission éditoriale. La note historique F **0,9/5 sur A1/A56** reste intacte.
La présente note porte sur tous les textes A1–A56 et les images A1/A10/A17–A56,
sans prétendre à une vérification de l'interface Playground.

## Pourquoi l'orange reste nécessaire

Les 13 Why A18/A20/A24/A27/A31/A34/A36/A38/A42/A43/A50/A54/A56 relient mieux le retour précédent,
le train courant et l'effet final. Les Check localisent le train avant/après.
Mais le vocabulaire commun `carrier/cell/projected transfer` remplace
`train/rail cell/arm`, et plusieurs préparations sautent le transfert qui rend
l'étape suivante possible. La négation « the model does not predict the filled
slot » perd la portée de « No available shift… ».

À **L4 A22→A23**, l'hérité disait « After this shift, the prepared route needs
2 moves to uncover a slot. » Le candidat ajoute les pixels et le prochain
déplacement, mais omet que **T monte de (15,44) à (15,34) via (15,39)**.
Le train vidé peut alors revenir à droite pour recevoir L : sans ce fait,
le lecteur voit un aller-retour sans raison. La preuve est la projection de
A22, son retour confirmé, puis le plateau source de A23.

À **L4 A25→A26→A27**, le nouveau Why annonce le train suivant et le remplissage
terminal à (45,54), mais saute le dépôt de **T à (45,44) via (45,39)**.
L'étape A27 est ainsi annoncée avant que son chargement intermédiaire soit expliqué.

À **L6 A51**, sept transferts remplissent C et enlèvent L pour dévoiler T.
Le Why/Check actuel ne nomme que C. La lecture A51→A52→A53 exige le second effet.
Même famille de lacune aux relais A29–30, A40–41, A47–49 et A53/A55.

Les **56 Observed** restent moins informatifs que l'hérité : un nombre de pixels
ou une simple fin de niveau remplace les positions physiques, la charge reçue
ou la case dévoilée. Les faits `sic.rail-transfer-return.v1` existent mais
leur rendu appartient à l'intégration commune.

## Preuves et limites

Le JSON voisin contient, pour chacune des 56 actions, les deux textes exacts,
les décisions de champ, références, coordonnées, projection et retour natif.
Aux victoires A18/A34/A50/A56, les frames gagnantes **3/7/3/5** ont ensuite
été extraites de GARE-review.json et examinées directement. Les quatre images
montrent les trains et charges à leurs positions projetées. Cette vérification
complète les triptyques dont le retour stabilisé d'A18/A34/A50 montrait déjà
le niveau suivant. L'interface Playground n'a pas été vérifiée.

## Correction spécifique suivante

Conserver le sélecteur et ses commandes. Faire passer la trace immédiate de
`project()` et celle du prochain geste ; expliquer le transfert immédiat avant
d'annoncer le suivant. Relier les contenus du vrai retour confirmé à la prochaine
étape et dater l'effet terminal après les mouvements restants.
Cas de régression : A22–23, A25–27, A51, A53. Rejeu GARE L1 obligatoire
sur le prochain SHA, puis nouvelle lecture des champs modifiés. La note ci-dessus
reste attribuée exclusivement à 6148e78e.

## Actions exactes à ouvrir dans Playground

- GARE, niveau 3, actions globales **17–18**.
- GARE, niveau 4, actions **19–34**, en particulier **21–27**.
- GARE, niveau 5, actions **35–36, 39–41, 44–50**.
- GARE, niveau 6, actions **51–56**.

Choisir le reçu natif du run 48466933820 correspondant à 6148e78e et lire
les actions dans cet ordre. Le JSON donne les commandes publiques exactes.
