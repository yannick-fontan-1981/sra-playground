# Série 21 · Ce que le retour permet de dire

## La référence de cette passe

[Quatre matrices F](../series-13/README.md) de `4f9d2632957dfafcb9752a870435ca91d6ac4bc4` face aux retours du [rejeu commun](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) sur `fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5`. Le [contrôle exécutable](check-historical.mjs) vérifie les 1 148 décisions dans l’ordre, chaque raccord avec le retour précédent, les références antérieures, les empreintes des textes et la correspondance avec la [projection du registre publié](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607263988/artifacts/16434576265) au rendu `de5de44c8b2c38b6753ed5469a3ea9751202bd7a`. Les états publics, les références et les 3 444 textes hérités concordent. Tous les champs restent sur le repli orange « Prewritten explanation » dans cette projection.

| Jeu | Actions | Why modifiés depuis F | Check modifiés | Observed modifiés | Note F |
|---|---:|---:|---:|---:|---:|
| AS66 | 161 | 103 | 103 | 0 | 1,5 |
| LS19 | 332 | 1 | 1 | 0 | 1,9 |
| SKBN | 109 | 0 | 0 | 0 | 1,8 |
| SS02 | 546 | 0 | 0 | 0 | 1,9 |

Ces notes portent sur F. Les propositions données par [le contrôle](historical.json) pour AS66 et LS19 sont des contre-épreuves de lecture. Elles restent hors du registre. Leurs producteurs partagés ne changent pas ici. Les 208 champs modifiés dans le rejeu commun ne reçoivent pas automatiquement la note de F.

## AS66 · Le point d’arrivée était déjà occupé

Dans Playground, ouvrir **L6 A91, A95, A99, A103 et A110** (locales 12, 16, 20, 24, 31), puis **L7 A126–127** (10–11). À A126, la formulation commune nomme maintenant les deux formes à comparer. Son retour « 136 pixels changed » ne permet toujours pas d’en suivre une en particulier. À A127, le Why envisage un franchissement sans situer le départ et le Check dynamique manque.

Sur les 58 projections, quatre départs ont un centre d’une autre couleur. Les trois premiers, A91, A95 et A110, sont réfutés. A99 et A103 montrent au contraire qu’un centre initial conforme ne garantit rien sur la fin. A127 donne un accord du moteur. Or le centre de la destination prévue en ligne 2, colonne 9 porte déjà l’encre 9 avant Down et la conserve sur les trois images. Le centre du départ prévu, ligne 4, colonne 9, porte l’encre 15. Le repli attribue le déplacement à ce geste. Le composé le présente comme confirmé. Le contrôle conserve la seule présence mesurée et le franchissement non démontré. Changer une seule des trois lectures de couleur empêche ce constat.

## LS19 · Deux candidats fixes et un troisième motif mobile

Ouvrir **L6 A174–175** (locales 1–2) puis **A204** (31). Le Why et le Check communs de A174 indiquent maintenant les deux positions. Le résultat dynamique dit encore « A pattern moved from pixel (17, 37) to pixel (17, 33). » L’hérité ne donne que les deux immobilités. Le contrôle compare les quatre régions 4 × 4 au retour immédiat et compose les deux constats ensemble.

> The piece at pixel (9, 37) and the piece at pixel (25, 41) stayed in place. A different pattern moved from pixel (17, 37) to pixel (17, 33).

Un déplacement de l’un des deux candidats ou une correspondance supplémentaire invalide cette lecture. Le départ d’A175 vérifie ensuite le raccord en (17, 33). A204 projette une recharge dans sept gestes sur une route de 17 gestes pour 22 mouvements disponibles. La nécessité affirmée par « The remaining route requires the additional reserve » n’est pas établie. Contrôler aussi **L3 A66 et A71** (30 et 35) avec quatre unités de déficit et **L7 A225 et A227** (5 et 7) à égalité. Ce calcul ne décide pas de la règle de fin de jauge.

À **L8 A317 puis A320** (39 puis 42), la réserve passe de 2 à 22 à la recharge. La valeur projetée de 19 correspond à une étape ultérieure. Le seul changement de jauge proposé dans le contrôle perd le lieu d’arrivée donné par l’hérité. Garder le repli. Le [chantier de LS20](../../sic-clarity-lot-5/ls20-common-integration.md) et le [suivi des retours couplés](../../sic-clarity-lot-5/tequ-tr87-8c289c99-review.md) sont à rapprocher avant toute modification commune.

## SS02 · Compter les pas avant de pousser

Ouvrir **L5 A226–227, A242–243 et A252** (locales 40–41, 56–57 et 66), puis **L8 A525–526** (63–64). Le choix A227 prévoit 86 commandes, dont 25 déplacements avant la poussée. Les seize premières commandes se terminent à A242. A243 conserve 70 commandes, dont neuf déplacements avant la poussée. Le retour de A252 doit identifier le premier changement de place de la pièce. Le personnage prend la position (15, 42), la pièce poussée est prévue en (15, 45). L’anglais hérité indique seulement « The movable pieces shifted to the predicted arrangement. » Le composé compte 23 pixels. Le reçu conserve une confirmation globale. Les trois champs restent orange, faute d’une mesure structurée indépendante du déplacement et de la position de l’acteur.

Les vérifications portent aussi sur 506 pas de transport, 18 créations d’appui et 13 dépôts sur une marque de pression. La pièce reste présente au départ suivant dans les 13 cas. Six textes natifs signalent aussi une ouverture. La mention textuelle sert au décompte historique, jamais à produire une nouvelle observation. La présence sur une marque à elle seule ne démontre aucune ouverture.

## SKBN · Transport direct

Le producteur commun `transport-contact.ts` avait le même blob `da5e43ab1e0bc3eee693ec53917ad4d9c20f5234` sur les cinq branches. Le [contrôle du lot 2](../../sic-clarity-lot-2/sk48-producer-review.md) identifie une seule action de transport appris sur SK48, A52. La correction distingue les deux producteurs par leur rôle. Le transport direct retient la scène de départ, les positions prévues et les marques. Le transport appris, qui peut aussi dépendre d’une géométrie induite, conserve son chemin actuel. Cela comprend **SKBN L5 A89–90** (locales 20–21) et **SK48 L2 A52** (33).

Les [tests du transport](../../../../tests/sic-transport-occupation-clarity.test.ts) changent les positions, décalent le personnage, déplacent une seconde caisse, suppriment des preuves et remplacent une observation par une limite officielle. Les [trois phrases](../../../../src/sic/transport-occupation-clarity.ts) emploient la grammaire commune. La distance complète et les pas de préparation viennent du plan avant le geste. La dernière position de la caisse ne peut être énoncée comme observée que si le retour courant fournit l’état du personnage et de toutes les caisses. Le nouveau résultat n’utilise pas la cible d’un dépôt ultérieur.

## Reproduire le contrôle historique

Depuis ce dossier, `node check-historical.mjs` lit seulement les quatre matrices F. Pour reproduire le fichier complet, exécuter `node check-historical.mjs CHEMIN` avec le répertoire extrait contenant `index.json` et les quatre fichiers `.json.gz` de la projection commune. Aucune nouvelle résolution n’est requise.
