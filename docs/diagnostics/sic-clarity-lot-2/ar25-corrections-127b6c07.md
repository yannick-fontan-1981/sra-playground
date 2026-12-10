# AR25 — compléments après le rejeu 127b6c07

Source relue : `127b6c07d7823b3e7a0ab589dd573d70110dbf76`, run 48475960666, artefact 16368601549. 255 actions, huit niveaux, commandes et préfixes F identiques. Ce document décrit des correctifs ultérieurs : leurs phrases ne sont pas créditées au rejeu 127.

## Deux mesures d’un même bouton

A19, A30–35 et A70–74 disent « ranks first among 2 compatible controls with the priority of the role ». Les faits `eligibleControls` contiennent pourtant le même bouton deux fois : un effet mesuré sur l’axe et un effet transféré depuis une pièce. Exemple A30 : ACTION1/axis/[0,-1] puis ACTION1/piece/[0,-1]. `coveragePlan` trie d’abord le rôle courant, puis l’ordre des commandes.

Le candidat ultérieur dit : « The measured displacement of the horizontal line of reflection at pixel (2, 47) ranks before the transferred displacement of the pieces. » Il n’invente plus deux boutons différents. Si deux commandes distinctes du même rôle restent réellement comparées, il nomme leur ordre ; si les enregistrements doublonnent un seul bouton, il ne transforme pas leur nombre en nombre de commandes.

## Un nombre constant peut cacher un changement de cibles

A79/81/108/109/158/161/193/231/233/240 : les nombres avant/après sont égaux mais `display.newTargetCount` et `lostTargetCount` sont positifs. À A79, le plan couvre encore quatre cellules, en quitte deux et en couvre deux autres ; le nouveau témoin est (38,23) en pixels affichés.

Avant 127 : « The projected movement keeps the coverage unchanged. »

Après préparé : « The projected movement keeps the count of the covered cells unchanged. The pieces and the reflections should lose coverage of 2 marked cells and the pieces and the reflections should cover 2 other targets. » Le lien préparatoire et la cellule témoin restent présents. Les paliers sans échange ne reçoivent aucune perte ou nouvelle cible inventée.

## Identifier le destinataire de Space

Les onze sélections orthogonales A95/101/130/132/152/174/184/199/215/225/242 ne promettent plus une pièce connue à l’avance sur 127. Leur Check « selection changes » reste cependant moins précis que la question héritée portant sur le destinataire. Le complément ajoute : « Identify the recipient of the selection after Space. » La stabilité de l’arrangement demeure un contrôle séparé.

La preuve acquise d’A225 sur 127 conserve un crop de 18×63 montrant l’axe précédemment sélectionné et la pièce qui reçoit effectivement la sélection ; la pièce demandée à (23,23) est hors champ. Le cadrage propre à cette famille inclut désormais également la pièce demandée. Le test natif A225, comme A132, vérifie que le crop acquis contient les deux points demandés et observés. La preuve est construite avec les pixels réellement acquis et n’affirme pas que la demande a réussi.

## Vérification et reprise

Quinze tests ciblés passent. Ils couvrent les 13 contre-exemples natifs conservés dans `sic-reflection-delta-127b6c07.json.gz`, l’ordre de deux commandes distinctes, un palier sans échange, les vrais retours A132/A209/A225, le cadrage A1/A33 et la sérialisation A91. Le contrôle de types ciblé des deux producteurs passe. Le chemin de décision, les gardes et l’apprentissage restent identiques ; seuls les certificats et les régions des preuves sont modifiés.

Branche : `codex/sic-clarity-lot-2`. Prochaine action exacte : sauvegarder le paquet, figer son SHA avec les correctifs CONN/CGWL, puis rejouer AR25 depuis L1. Vérifier les 255 commandes et les huit préfixes contre F ; relire A19/A30/A70, les dix échanges à nombre égal, les onze Check de sélection et les crops A132/A225. La revue et la note de 127 restent attachées à leurs textes réellement actifs ; aucune admission commune n’est modifiée.
