# SNAR, RE86 et AR25 · Ce que le geste vient de changer

La [comparaison des 33 résultats](physical-results.json) juxtapose l’hérité, les solutions dynamiques existantes, la nouvelle composition et les deux preuves publiques. Chaque entrée est une proposition éditoriale. Sa signature sert à vérifier ultérieurement le texte sur un nouveau reçu. Elle ne change aucun affichage. Le [lecteur commun](../../../../src/sic/physical-results.ts) est raccordé sur `b0598931d974533f90cbb2d4e8cd3d3b5aecb833`.

| Jeu | Note historique → estimation de lecture sur 5 | Why blanc / orange | Check blanc / orange | Observed blanc / orange v382 → projection maximale | Gain envisagé |
|---|---:|---:|---:|---:|---:|
| [SNAR](../snar-review-8216c070.md) | 4,1 → 4,2 | 163 / 0 | 163 / 0 | 0 / 163 → 8 / 155 | +8 |
| [RE86](../re86-review-bd7359e1.md) | 4,4 → 4,4 | 561 / 0 | 561 / 0 | 0 / 561 → 23 / 538 | +23 |
| [AR25](../ar25-delta-127b6c07-98fad8da.md) | 4,2 → 4,3 | 255 / 0 | 255 / 0 | 0 / 255 → 2 / 253 | +2 |

La note provisoire tient compte du lien rétabli entre deux gestes. La révision de couleur de RE86 est plus intelligible, mais la longueur des résultats de transformation et l’absence de rappel des dimensions à A419 limitent le gain. Les notes antérieures sont celles des revues sur `8216c070`, `bd7359e1` et `98fad8da`. Les textes de Why et Check sont conservés. Le contrôle des 1 958 signatures déjà blanches et le décompte final relèvent de la confrontation au rejeu. Les 946 autres résultats gardent leur traitement antérieur dans ce périmètre. Aucun jugement sur le déploiement ne découle de cette lecture.

## SNAR · Deux Space, deux effets différents

- **L5 A103.** L’hérité signale une entrée non confirmée. Le candidat « A pattern moved from pixel (23, 36) to pixel (23, 32). » risque de faire croire que la pièce s’est déplacée. La pièce reste ligne 8, colonne 6. Un obstacle occupe maintenant la case visée juste au-dessus, ligne 7, colonne 6. Ce retour ne suffit pas à classer la case comme un mur. Le Why suivant envisage d’attendre.
- **A104 → A105–106.** « The pulse changed a closed passage into an opening. » ne localisait pas le passage. « 1131 pixels changed. » perdait même l’ouverture. Le nouveau retour donne la position et le coût. « The controlled piece stayed at row 8, column 6. The crossing at row 7, column 6 remained occupied. The passage at row 8, column 7 opened after Space. The reserve changed from 3 pulses to 2 pulses. » Le Why d’A105 peut maintenant justifier Right par l’ouverture latérale. Les deux Right atteignent successivement les colonnes 7 et 8 sur la même ligne. Le premier confirme le franchissement, le second la poursuite.
- **A114 → A115.** Cette fois la réserve est déjà vide. L’hérité mentionnait une scène modifiée, le candidat 44 pixels. La pièce reste ligne 6, colonne 12. « The obstacle left the crossing at row 7, column 12. No new passage opened. » Le passage inférieur devient libre du fait du départ de l’obstacle. Down l’emprunte à A115. La phrase laisse au Why d’A114 le rappel de la réserve vide.
- **L6 A158 → A159.** « The piece reached the projected tile. » ne distingue pas les deux étapes. Les décomptes de 125 puis 12 pixels ne donnent aucun repère. Left mène de la colonne 12 à la colonne 11 sur la ligne 5. Le contrôle du préfixe autorise ensuite Up vers la ligne 4, colonne 11. La décision avait déjà prévu ce second geste sous condition. Le retour d’A158 fournit son point de départ et la référence de continuation.

Le contrôle reprend [l’oracle de la première campagne](../common-candidates/snar/observed.mjs) sur les images du reçu commun. La grille mesurée avant le geste fixe le masque de la pièce, les bords des passages et les pixels de réserve. Le témoin structuré, absent sur la v382, est reconstruit uniquement pour ce contrôle hors ligne. En vérification distincte, la méthode native `record` appliquée aux huit paires de plateaux et aux images intermédiaires a rendu les huit mêmes phrases. À A159 elle part bien de l’état acquis à A158.

## RE86 · Le centre est correct, la couleur peut démentir la route

- **L8 A411–412.** Les candidats comptaient 52 puis 51 pixels. L’hérité indiquait des dimensions projetées et une position interne. Le lecteur vérifie chaque pixel du contour, le curseur central et les parties visibles de l’autre cadre. La largeur de l’orange passe de 16 à 19 puis 22 pixels. Sa hauteur passe de 10 à 7 puis 4. Les centres publics sont (43, 52), puis (42, 54). Les quatre marques restent l’objectif du placement ultérieur. Le magenta est encore un projet.
- **A419 → A420.** L’hérité évoquait plusieurs causes possibles de désaccord avant de préciser que le contour était conforme. Le candidat comptait 73 pixels ou signalait une contradiction sans la nommer. La proposition situe l’écart. « The center of the selected outline moved from pixel (42, 36) to pixel (42, 33). SIC predicted cyan, but the contact changed the outline from orange to green. The outline showed green at pixel (32, 31). SIC stopped the route. The other outline stayed in place. » La position correspond au Check. La couleur mesurée, verte sur les 48 pixels du contour, réfute le cyan. La révision capturée à A420 cite précisément le retour d’A419. À A420, le même pixel (32, 31) est cyan et le centre atteint (42, 30). Le lecteur contrôle la dimension 22 × 4 sans la répéter dans ces deux résultats. C’est une réserve éditoriale pour A419 si la confirmation explicite du contour est jugée nécessaire. Une proposition écartée laisserait 22 blancs et 539 orange sur RE86.
- **A430.** Les 60 pixels modifiés du candidat ne distinguaient pas la source du contour. L’hérité donnait orange puis magenta. Le texte situe le magenta en (10, 21), sur le bord après contact. Le centre va de (24, 21) à (21, 21). Le pixel est un point de vérification. La phrase n’attribue pas à ce seul pixel le pouvoir de recolorer la pièce.
- **A448–452.** La largeur du magenta passe de 16 à 13, 10, 7 et 4 pixels. La hauteur évolue en sens inverse. A450 intercale un déplacement de trois pixels vers le bas à largeur constante. Le centre passe de (54, 9) à (54, 12). Les autres changements restent des étapes de préparation du placement des quatre marques.
- **A458–466.** Neuf déplacements de trois pixels vers le bas. L’hérité répétait exactement le même résultat. Le candidat oscillait entre 22 et 23 pixels modifiés. La nouvelle composition suit le centre magenta en colonne 48, de la ligne 18 à la ligne 45. À chaque geste la destination est le départ vérifié du suivant.
- **A494–496 et A533.** Le cadre cyan s’élargit de 13 à 16, 19 puis 22 pixels. Le jaune se rétrécit de 7 à 4 à A533. L’héritage ne distinguait pas ces couleurs dans le résultat. Les transformations orange, magenta, cyan et jaune ne sont pas interchangeables, même lorsque les dimensions se répètent.

Les [permutations initiales](../common-candidates/re86/observed.mjs) A411 ↔ A430 et A419 ↔ A420 sont reprises. Même en recalculant l’empreinte du plateau substitué, la position, le contour ou la couleur excluent la phrase. Le test rejette aussi un seul pixel discordant hors du point cité.

## AR25 · La pièce demandée et celle qui reçoit le contrôle

- **L8 A225.** L’hérité « The selection moved to the piece. » laissait ouverte la question décisive. « The return supported the prediction after Space. » risquait de valider à tort le destinataire demandé. La sélection change réellement et la géométrie reste stable. Le marqueur identifie pourtant une autre pièce. « Space selected the piece at pixel (41, 41), but it did not select the targeted piece at pixel (23, 23). The pieces and the lines stayed in place. » Le repère est un pixel marqué de la pièce. Plusieurs pixels portent le signe de sélection.
- **A226.** La décision capturée cite le destinataire observé à A225. « 136 pixels changed. » ne dit pas si Left agit sur le bon objet. L’hérité donnait la couverture et une position prédite anonyme. « The selected piece moved from pixel (41, 41) to pixel (38, 41). The pieces and the reflections covered 0 of 60 marked cells. » Le contrôle est vérifié et la couverture reste nulle. Le Why situe l’alignement ultérieur en (14, 20). Le déplacement de ligne à A224 reste exclu de ce lecteur de pièces.

## Reproduction et portée des contrôles

Les archives proviennent de la source `fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5` du run commun `48573613590`. Les trois empreintes SHA-256 des ZIP ont été revérifiées.

| Archive | Niveaux / actions | SHA-256 du ZIP |
|---|---:|---|
| [SNAR · 20](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419163312) | 6 / 163 | `7cbf544b36a45b37fef582d955fdf0dfd4016334d034d843d4320a8ea0498328` |
| [RE86 · 09](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420750406) | 8 / 561 | `ad9c5cbeefddc89a79ca4199c0bdca8deb2fea923066061ca7aff83c3c156051` |
| [AR25 · 22](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419573776) | 8 / 255 | `cbdc46594b2470609ac0ea7b4634321449ce72bee040d9d2090a6073d1b6323b` |

Le [test de confrontation](common-integration/physical.test.mjs) lit les trois parcours depuis le niveau 1 dans le format de [compare.mjs](compare.mjs). La racine contient pour chaque jeu les deux fichiers `native.jsonl` et `native.jsonl.audit.jsonl.gz`. Les cinq contrôles passent sur les reçus communs. Ils couvrent aussi les substitutions de cible, de reçu, de grille, de sélection, de réserve et de preuve périmée. Le lecteur ne prend aucune décision de jeu et ne modifie aucun budget.

```sh
SIC_LOT2_RECEIPTS=/chemin/vers/les/reçus node --test common-integration/physical.test.mjs
```

## Décision après les deux rejeux natifs

Le [run 48603492783](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48603492783/artifacts/16431154637) confirme les 22 niveaux et 979 commandes des trois jeux. Sur les 33 propositions, les deux retours intermédiaires A106 et A158 de SNAR restaient de simples décomptes. Les autres textes et signatures concordaient, y compris celui de RE86 A419, laissé orange car les dimensions 22 × 4 disparaissaient.

Le mécanisme de navigation reporte l’enregistrement de la trajectoire jusqu’à la fermeture de sa séquence. Sur une étape encore ouverte, le producteur transmet maintenant la mesure de la seule commande courante. Le [contre-exemple à deux pas](common-integration/grid-prefix.test.mjs) vérifie que le premier retour reste indépendant du suivant et qu’un préfixe dépourvu de la preuve antérieure est rejeté.

Le [run 48607372979](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48607372979/artifacts/16434771257) sur `bee68c12` confirme les six niveaux et 163 commandes de SNAR. « 14 pixels changed. » devient « The controlled piece moved from row 8, column 7 to row 8, column 8. » À A158, « 125 pixels changed. » devient « The controlled piece moved from row 5, column 12 to row 5, column 11. » Le registre retient ainsi 8 Observed pour SNAR, 22 pour RE86 et 2 pour AR25. Leurs 1 958 Why et Check restent admis.
