# CRAF — revue finale du correctif de phase, source 78666b51

## Reprise et parcours vérifié

Source native **78666b5195d8e41e6f8d094ecdf0677781bf1d03**, branche `codex/sic-clarity-lot-4`. Run **48482958716**, job **148934800738**, artefact **16370364577**, archive `series02-04-78666b51.zip`, SHA256 **62e761c2ac701e2a39bf18061bd26ec3ec0b612544a3274ed1db5dbb3f3da2a7** vérifié par le parent après téléchargement.

Le rejeu depuis L1 termine **6 niveaux / 106 actions / 0 récupération**. TypeScript et tests passent ; traces, effets, préfixes et budgets restent identiques à F. Trace `35ede3d950cc656d021d22f93eee9d75aafd29b6cbff327f1c993883bea7da58`. Le résultat est distinct du jugement éditorial.

**63 actions / 189 champs** restent le seul périmètre noté : L1–L3, A1–36, et L6, A80–106. Les 43 actions de L4/L5 ne sont pas ajoutées à la revue. Le delta contre `57a94cee059e66d9b3ff5651528bef8e57ebbb93` contient **43 Why et 7 Check modifiés**, aucun Observed. Les 50 champs modifiés ont été relus dans l’ordre ; les **139 champs identiques gardent exactement leur verdict précédent**.

| Champ | Proposé blanc | Maintenu orange |
| --- | ---: | ---: |
| Why | 44 | 19 |
| Check | 63 | 0 |
| Observed | 0 | 63 |

Note **3,6/5 sur ces seuls 63 triplets**, contre 3,2 sur 57a94cee : clarté 3,5 ; fidélité 3,5 ; continuité 2,5 ; utilité des preuves 3,5 ; présence mécanique 5. Les 19 moments de cette portée ont du contenu présent. Le corpus F en retenait 17 ; ce changement de dénominateur ne constitue ni qualité ni admission. Le registre natif reste à **0 admission**.

Les 189 héritages, les faits et les références (après normalisation du seul identifiant de session) concordent exactement avec le reçu précédent. Les 14 PNG communs aux deux reçus sont identiques octet pour octet. Les sept inspections antérieures A2, A7, A9, A91, A94, A104, A106 sont réutilisées sur cette preuve d’identité ; A14, A15 et A27 ont été ouverts sur les PNG du reçu final.

Cette dernière passe utilise les lignes natives `SIC_REVIEW_ROW` et `SIC_IMAGE` du job, avec les offsets, tailles et SHA256 des lignes conservés par le runner. L’exécuteur étant hors ligne, ce sous-agent n’a pas recalculé indépendamment les 63 hashes du nouvel audit complet ; les 63 lignes du reçu précédent avaient été vérifiées localement. Aucun contrôle absent n’est présenté comme effectué.

## Avant/après avec preuve et décision séparée

**A1/A3/A6/A8 — retrouver le symbole solide.** Les Why guidés gardent désormais le caractère solide et donnent le pixel de la bonne couleur : par exemple « The guide marks the yellow solid symbol at pixel (5, 12). The test requires a selection. » Le test nécessite une sélection ; la première sélection ne se voit plus attribuer prématurément une opération. `valueSource=pointed_solid`, `value=11` à A1 et `target=[4,11]` justifient ce repère. Le Check demande le contour de sélection sur ce même symbole. Why et Check sont proposés blancs.

**A2/A4 — charger le symbole sélectionné, pas la couleur de fond.** Les jugements déjà acquis sont inchangés : jaune puis bleu sont pris depuis le symbole sélectionné et son contour mesuré, alors que les cellules cliquées ont un fond d’une autre couleur. Les faits de sélection demeurent attachés à leur observation réelle ; les pixels du slot ne deviennent pas une couleur de symbole.

**A5 — retour au stock.** Avant le correctif de phase, le nouveau Check avait perdu le lieu de retour. Il dit maintenant « Compare the returned symbols at the stock and the products of the visible recipe », après la vérification de vidage des slots. Le Check est proposé blanc. Why reste orange : le choix guidé conserve des comptes de diagramme mais pas les valeurs de la première recette. `clickedValue=15` désigne le bouton/branche ; aucune couleur de produit n’en est déduite.

**A7/A9 — première livraison guidée.** La couleur vient du symbole sélectionné, jamais de `clickedValue=4` dans le fond du récepteur. A7 dit : « The selected green symbol at pixel (5, 22) matches the open request with the green outline at pixel (51, 45). Click at pixel (51, 45) tests the delivery of this symbol. » La preuve est `selected.value=14`, le point sélectionné `[4,21]` et `diagram_point_hollow_matches_tight_value_count=1`. A9 emploie le cyan avec le même type de correspondance mesurée. Le contour creux est conservé et le clic demeure un test. Why et Check sont proposés blancs ; Observed reste indépendant et orange.

**Sélections livrables A10/A12/A19/A21/A33/A35/A80/A85/A105.** Le symbole présent dans le stock et la demande ouverte ont chacun leur repère. À A80, cyan au pixel (5,32) correspond à la demande au pixel (48,51), calculé depuis `demand.box=[46,49,48,51]`. Le lecteur n’a plus à retrouver seul laquelle des demandes est visée. Ces neuf Why sont proposés blancs.

**A15 et les quatorze chargements transférés — distinguer avant et après.** La version 57a94cee disait « The slot ... stays empty » puis demandait dans Check qu’il se remplisse. La version finale dit « The slot of the operand at pixel (47, 15) is empty ». La phrase décrit l’état avant le clic. Le Check décrit le remplissage attendu après le clic. L’image A15 confirme ce passage : slot de gauche vide, puis symbole magenta chargé. Les 14 Why concernés, A15/A17/A24/A26/A29/A31/A83/A88/A90/A93/A96/A98/A101/A103, sont proposés blancs. Le test causal de phase conserve exactement les faits et distingue `is empty` de `stays empty`.

## Les liens au plan qui restent ouverts

**Quatorze sélections de recette restent orange.** A14, A16, A23, A25, A28, A30, A82, A87, A89, A92, A95, A97, A100, A102 localisent correctement le stock, mais « the visible recipe needs this symbol » ne distingue pas encore la recette et son besoin dans le plan. Plusieurs diagrammes sont visibles, notamment à A14. Les valeurs d’entrée/sortie de la recette sélectionnée sont bien présentes ; elles peuvent être rendues. Son repère de diagramme et le consommateur ultérieur ne sont pas retenus dans ce certificat. Le dossier distingue ce qui existe déjà de ce qui manque : aucun faux fait absent n’excuse une information disponible, aucun futur consommateur n’est inventé.

**A27, A91, A94, A99 restent orange.** Les opérations intermédiaires rendent les bonnes couleurs, quantités et le bouton, mais perdent le besoin ultérieur de l’héritage. A94 décrit correctement un rose produisant deux bleus ; « 2 blue symbols do not match the open requests » ne répond pas à la question « pourquoi les fabriquer maintenant ? ». Le champ `intermediate=true` indique seulement l’absence de livraison directe. Le certificat ne conserve que le premier job de la recherche, pas l’arête sélectionnée vers sa recette consommatrice. Cette lacune relève des faits du planificateur propre, pas automatiquement d’un helper commun.

La chaîne A87→A91→A94→A99→A104 montre le problème sans autoriser une reconstruction après coup. A104 confirme bien que deux verts permettent de produire un magenta ; il faut conserver ce besoin au moment où le plan est choisi pour l’expliquer sur les opérations précédentes. La réussite du niveau ne prouve pas que cette dépendance figurait dans les faits capturés plus tôt.

**Les 63 Observed restent orange et identiques.** Les pixels changés ou l’achèvement officiel perdent la sélection, le chargement, la correspondance des symboles, les quantités ou la preuve de remplissage. A9 enregistre l’achèvement sans frame de remplissage explicite ; A106 dispose de frames gagnantes montrant le remplissage attendu. Ces deux preuves ne sont pas interchangeables. Le cas/test de composition commune doit garder l’effet physique et l’avance officielle séparés.

## Prochaine action exacte et Playground

Conserver les **82 champs refusés en orange**. À l’intégration, rendre les valeurs de recette déjà disponibles, retenir le repère du diagramme et la dépendance réellement choisie vers le consommateur intermédiaire, puis composer les Observed structurés. Reprendre les mêmes 63 actions après une telle mutation. Aucun nouveau rejeu n’est requis pour la revue seule de cette source.

Ouvrir CRAF sur **78666b51** :

| Lien à vérifier | Actions globales | Actions dans le niveau |
| --- | --- | --- |
| Sélection, chargement, retour au stock, première livraison | A1–9 | L1, actions 1–9 |
| Recette choisie, slot vide avant remplissage | A14–18 | L2, actions 5–9 |
| Produit intermédiaire puis recette consommatrice | A23–32 | L3, actions 3–12 |
| Première livraison et décomposition rose→deux bleus | A80–86 | L6, actions 1–7 |
| Premier vert intermédiaire et seconde décomposition | A87–94 | L6, actions 8–15 |
| Second vert puis consommation des deux verts | A95–104 | L6, actions 16–25 |
| Dernière demande et preuve gagnante | A105–106 | L6, actions 26–27 |

Le JSON associé contient les 189 verdicts, les textes hérités et les deux versions composées, les faits/evidences natifs, leurs localisateurs, le détail des identités et les quatre cas/tests proposés. Le correctif de phase n’a modifié ni les choix ni les commandes.
