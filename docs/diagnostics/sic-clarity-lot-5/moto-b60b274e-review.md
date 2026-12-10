# MOTO — delta qualifié sur b60b274e

Branche : `codex/sic-clarity-lot-5`. Source native : **`b60b274e7b1fc3c1fc09e63a52a676ab9ffd6e36`**. Run : [48471166084](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471166084). Archive `sic-clarity-lot-5-b60b274e7b1fc3c1fc09e63a52a676ab9ffd6e36-attempt-1`, ID `16364979992`, SHA-256 `978239c9d87ad20e0a730df00e902a9d9007302f9e37a5bd41a4c3747f5355f6`.

## Résultat vérifié et portée de la relecture

MOTO termine depuis L1 **6 niveaux en 57 actions**, réparties 6/7/9/11/11/13. Les commandes, les effets publics, les préfixes de niveau et les budgets concordent avec F. Aucun Why absent, choix invalide ou renvoi de preuve futur, étranger ou introuvable. Les **32 tests prioritaires** et TypeScript passent sur ce SHA ; ces portes concernent les trois priorités, pas une campagne complète.

La revue reprend les **57 actions/171 champs** relus chronologiquement sur b458cf9, puis relit directement dans l'ordre les **25 Why et 16 Check modifiés**, ainsi que les **16 retours locaux proposés modifiés**. Les 57 héritages, les faits de choix et de résultat, les commandes et les 57 charges utiles de preuve sont strictement identiques entre les deux reçus. Les SHA-256 des lignes brutes du nouveau reçu sont vérifiés séparément. Les douze preuves vues directement sur b458cf9 restent utilisables par cette identité vérifiée ; la note ne prétend pas avoir vu 57 crops.

## Verdicts indépendants

| Champ | Candidat textuel satisfaisant | Héritage orange à conserver |
| --- | ---: | ---: |
| Why composé | 57 | 0 pour qualité textuelle ; admission commune inchangée |
| Check composé | 57 | 0 pour qualité textuelle ; admission commune inchangée |
| Observed composé courant | 0 | 57 |
| Observed local proposé, non intégré | 57 | 57 restent orange à l'écran jusqu'au raccord qualifié |

Les 25 instructions ne demandent plus de deviner à quoi renvoie « it ». Les 16 listes longues de poteaux immobiles sont regroupées en **“the other pieces of the planned layout”**. La portée reste limitée aux poteaux du plan ; le texte ne prétend pas mesurer l'immobilité de tous les objets du plateau. Les positions individuelles, la couleur, la pièce sélectionnée et l'invariant `otherPostsUnchanged` restent dans les faits et leurs preuves.

Les retours proposés répondent désormais à chaque question : déplacement réel du véhicule et retour au départ, marques de sélection, placement à la cible avec placements encore requis, ou entrée dans l'ouverture sur une image témoin. Le rendu courant commun conserve cependant ses nombres de pixels changés ou son seul compteur de niveau. Il reste orange.

## Avant / après avec preuves

**L1 A3, geste local 3 — Why.** L'héritage conservait le quart de tour et la destination. Le candidat b458 finissait par “Move it to pixel (23, 43).” après avoir mentionné le véhicule blanc. Le nouveau texte garde le modèle, le premier virage et la même destination puis dit : **“Move the selected orange piece to pixel (23, 43).”** La couleur vient de `choiceFacts.posts[index].color`, la sélection de `selected=index`, la cible de `layout[index]` et l'ordre du trajet de `proof.route`.

**L4 A24, geste local 2 — Check et retour proposé.** L'ancienne liste énumérait quatre autres poteaux avec leurs coordonnées. Le Check devient : **“Check whether the selected orange piece appears at pixel (23, 35). Check whether the other pieces of the planned layout stay in place.”** Le retour proposé donne le déplacement orange (7,39)→(23,35), conserve les autres poteaux, puis dit que quatre repositionnements restent nécessaires. `positions` et `otherPostsUnchanged=true` confirment exactement ce groupe ; il ne s'agit pas d'un élargissement à tout le plateau.

**L6 A56, geste local 12 — suite autorisée.** Le rendu courant dit “50 pixels changed.” Le retour local proposé dit : **“The magenta movable piece at pixel (55, 35) moved to pixel (55, 19). The other pieces of the planned layout stayed in place. The visible layout matches the planned layout. SIC can test the launch.”** `remainingPlacements=0` explique pourquoi le lancement est maintenant possible.

**L6 A57, geste local 13 — preuve finale.** Le compteur “SIC completed level 6.” reste insuffisant. Le retour proposé conserve l'entrée à pixel (3,23), la direction vers la gauche, l'image 48, puis le niveau officiellement terminé. La preuve d'entrée est identique au reçu b458 ; elle n'est pas déduite du compteur.

## Note de ce périmètre : 3,9/5 provisoire

| Axe | Note /5 | Limite retenue |
| --- | ---: | --- |
| Clarté, vocabulaire compris | 4 | L'objet du geste et les invariants sont désormais lisibles ; le résultat courant reste générique. |
| Fidélité | 3,5 | Les décisions et les incertitudes restent fidèles ; Observed courant perd toujours le détail physique utile. |
| Enchaînement | 3 | Le plan et la réutilisation sont expliqués, mais le résultat courant ne ferme pas encore les tests. |
| Preuves | 4 | Les 57 lignes et les faits sont intègres ; douze preuves vues sur le reçu précédent sont identiques sur ce SHA. |
| Couverture décisive | 5 | Méthode existante `selectDecisiveMoments` : 45/45, 43 variantes sur 57 actions ; présence mécanique distincte de l'admission. |

Calcul : `(4 + 3,5 + 3 + 4 + 5) / 5 = 3,9`. Le composé courant seul est noté. Les retours locaux proposés et l'héritage n'ajoutent aucun point. La note F 0,4/5 sur A1/A57 et la note b458 3,7/5 sur 57 actions restent historiques et inchangées.

## Ancres du reçu b60b274e

Membre : `lot5-artifacts/priority.jsonl.audit.jsonl`. Session `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9`. Le JSON de revue contient les références complètes avant/après et toutes les ancres des 171 champs.

| Action | Offset | Octets | SHA-256 de la ligne |
| --- | ---: | ---: | --- |
| L1 A3 | 360444 | 106419 | `71d695b7f9a940078e146eb2959e8118f2a0ca68180d964aa7a1e9ce8d98ae69` |
| L4 A24 | 6414713 | 282760 | `d2225f14ee7572e34547e6cbdd7c1408f4438485469dce2f755135495c47507a` |
| L6 A56 | 17582505 | 309549 | `2feb92605a99fc01f7edd42767976c701f816be35af03db504a57a62857b524d` |
| L6 A57 | 17892054 | 777322 | `fca4a5c9bc9c62ecdd9abbd93d623b8706c728da05dd765319a8b9033cbb5cb6` |

## Prochaine action exacte

Ouvrir dans Playground **MOTO, L1 geste 3 ; L4 geste 2 ; L6 gestes 12 et 13**. Pour relire l'enchaînement entre niveaux, ajouter **L2 gestes 1 et 3**, **L3 geste 1** et **L6 geste 1**. Les indices globaux correspondants sont **A3/A24/A56/A57**, puis **A7/A9/A14/A45**.

L'intégration commune doit brancher le retour typé après validation des références et garder un verdict indépendant pour chaque champ. Aucune admission automatique, aucun raccord commun, aucune modification de main ou publication du site n'est compris dans cette revue. La série suivante GRAV/KATA aura son SHA et son reçu propres ; LS20 reste réservé à la correction commune du producteur partagé.
