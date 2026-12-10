# WA30 — revue finale du delta d2bb9230

## Reprise et résultat vérifié

Source native **d2bb9230ca263f06a019e71bf52acae5dee4c097**, branche `codex/sic-clarity-lot-4`. Run **48481898597**, job **148931278791**, artefact **16370568883**, archive `series03-07-d2bb9230.zip`, SHA256 **9321dd90b47bfc7819ac9b1a42384d5c4abc09a29ef0eca0faec6c68c366147a**, vérifié localement.

Le rejeu depuis L1 termine **9 niveaux / 613 actions / 0 récupération**. TypeScript et tests passent ; traces, effets, préfixes et budgets sont identiques à F. Trace `b66300dd5d4096e5a33d3facc34ff9f5ff21fcd6d2238d60f5f69b93a8c9add9`. Ce résultat valide le parcours, pas la clarté des phrases.

La portée éditoriale reste **70 actions / 210 champs** : A1, A360–362 et L9 entier, A548–613. Les 543 autres actions ne reçoivent aucune nouvelle note. Les 70 lignes natives ont été vérifiées par offset, taille et SHA256 avant l’interruption de l’exécuteur, ainsi que leurs faits de choix, images publiques et palettes. Les commandes, les 210 textes hérités et les frames sont identiques à d6af9503 ; faits et références le sont après la seule normalisation de l’identifiant de session.

Le delta contient **53 Why, 10 Check, 0 Observed modifiés**. Ces 63 champs ont été relus dans l’ordre sur les lignes natives `SIC_REVIEW_ROW` du job indiqué. Les **147 champs identiques gardent exactement leur verdict précédent**. Les 23 PNG disponibles sur les deux reçus sont identiques octet pour octet. Les 13 images déjà inspectées sur d6af peuvent donc être réutilisées ; six images du reçu final ont aussi été ouvertes : A550, A562, A595, A609, A612, A613.

| Champ | Proposé blanc | Maintenu orange |
| --- | ---: | ---: |
| Why | 39 | 31 |
| Check | 47 | 23 |
| Observed | 2 | 68 |

Note **3,5/5 sur ce seul périmètre** (d6af : 3,1). Clarté 3 ; fidélité 3,5 ; continuité 3 ; utilité des preuves 3 ; présence mécanique 5. Les huit moments relus A1, A548, A557, A558, A569, A609, A612, A613 ont un contenu présent, ce qui ne vaut aucune admission. Le corpus F retenait A549 à la place d’A612 : ne pas confondre les dénominateurs. Le registre natif reste à **0 admission** ; les propositions n’ont pas modifié de registre commun.

## Ce que le delta répare réellement

**A1 et les approches directes.** Le Why relie de nouveau la position de préparation à la mise en face de la pièce pour un test d’attachement. Il ajoute le transporteur courant et conserve la pièce, le receveur, le nombre de commandes et les routes comparées. A569, A571–573, A578–586 et A597–599 peuvent ainsi rejoindre les Why déjà admis du transport. A570 reste orange : le détail de la condition réfutée en A569 manque encore derrière « projected placement ».

**A550–568 : transfert partagé.** A550 distingue maintenant **3 mouvements de la portion courante** et **5 commandes de mouvement pour la route**, avec `route.remaining=3` et `transfer.moves=5`. A553 garde les 2 commandes de mouvement. A554 nomme l’espace requis pour le transporteur **et** la pièce chargée. A556/A568 localisent le site partagé et conservent un **essai éventuel de reprise**, sans transformer cette reprise en effet garanti. Les deux Why de détachement sont proposés blancs.

A562 explique un changement d’orientation sur place, confirmé par `pose=prediction.pose=[12,8]`, `face=[1,0]`, `prediction.face=[0,-1]` et `transfer.part=[12,7]` : « The controlled carrier at row 9, column 13 rotates in place … to prepare a test of attachment. » Le nouveau texte ne raconte plus un déplacement vers la case déjà occupée.

Ces réparations ne rendent pas tous les Why de transfert blancs. Le repère utile « from the other side » disparaît encore derrière « shared site » : plusieurs acteurs sont visibles et le côté/acteur de reprise n’est pas identifié dans les faits du certificat. Sur A553/A563, la phrase ne dit plus explicitement que la pièce est déjà directement en face. Les cas sont classés **producteur propre / fait à retenir**, jamais « commun » par le seul emplacement du helper. Ne pas inventer le partenaire à partir de `handoff=true`.

**A577/A608 : repos après détachement.** Why conserve maintenant séparément le maintien au receveur et l’apparence de repos. Check ajoute l’orientation conservée du transporteur à sa position. Les deux canaux sont proposés blancs ; Observed garde son verdict orange indépendant.

**A587–596 : préparer le contact au bon moment.** Les coordonnées du point de préparation et de l’autre acteur sont de nouveau distinctes. A595 relie la rotation sur place à l’arrivée prédite après **un tour** à row 6, column 5 ; le transporteur contrôlé est à row 7, column 5. Why passe en proposition blanche. A596 Check vérifie que l’autre acteur **quitte la case de contact**, puis vérifie position et orientation propres ; il ne promet pas une disparition générale de l’acteur.

A587–594 Why restent orange : « alignment » est moins explicite que la condition héritée de faire face à l’autre pièce au point d’arrivée. A596 Why reste inchangé et conserve son ancien verdict orange.

**A609–613 : attendre sans contradiction.** Avant, Check demandait simultanément l’immobilité des autres pièces et leur transport. Après, il vérifie la pose et l’orientation propres, observe la pièce suivie et les receveurs suivis, sans garantie d’immobilité extérieure. « No resting piece » n’est plus assimilé à une case physiquement vide. Les cinq Checks de cette chaîne sont proposés blancs.

A609/A610/A611 citent correctement les retours A608/A609/A610 qui ont réellement montré le transport extérieur. La position retenue et le compte de receveurs appartiennent au début de chaque nouveau préfixe ; le choix de dégagement compare deux options et conserve sa distance au receveur le plus proche.

A612/A613 datent désormais explicitement les positions et le compte comme **antérieurs**. La référence témoin reste celle du retour A610, `...revision:611:frame:cadac2023e37eb63`, distincte du soutien immédiat après A611/A612. Why reste orange : le rang historique n’est pas rendu et les faits externes actuels ne sont pas reconstruits depuis `deliveryWaitReturns`. L’image A612 montre pourquoi l’ancienne position row 8, column 8 ne peut être présentée comme actuelle. Le Check peut demander de comparer la pièce suivie par son ancien repère sans prétendre qu’elle l’occupe encore.

## Ce qui demeure ouvert

Les **21 Checks de positions/bordures projetées** restent orange : A550, A555, A557–559, A567, A570–572, A576, A579–586, A597–598, A607. Les cellules et valeurs réellement surveillées par le garde ne sont pas transportées dans les faits du choix. Il faut conserver ces faits exacts, pas les inférer du retour. A557 exige notamment border5 contre expected3 à row4,column12 ; A558 révèle une pièce inattendue à row4,column13 ; A569 ne confirme pas le repos attendu.

Les deux Why/Check `prepared` A548/A549 restent orange. Leurs deux Observed restent les seuls proposés blancs : ils conservent le déplacement réellement vu et l’échec de l’arrivée indiquée.

Les **68 autres Observed** sont strictement identiques à d6af. Le compte de pixels, le mouvement d’un motif ou la seule contradiction ne restituent pas les rôles, l’orientation, la pièce chargée et les conditions décisives. A613 conserve en héritage le receveur nouvellement au repos row6,column8, **9/13** receveurs visibles avec une pièce au repos, l’incertitude sur l’arrangement gagnant complet et l’achèvement officiel séparé. Le nouveau « completed level 9 » ne peut pas les remplacer.

## Prochaine action exacte et Playground

Conserver les **122 champs refusés en orange**. Lors de l’intégration, enrichir les faits projetés effectivement surveillés, reconstruire les descriptions d’attente depuis le retour déjà revalidé et résoudre les rangs historiques. La prochaine passe privée doit rendre la condition de face et le côté de reprise seulement à partir du fait retenu et prouvé. Aucun nouveau rejeu sans nouvelle mutation.

Ouvrir WA30 sur la source **d2bb9230** :

| Parcours | Actions globales | Actions dans le niveau |
| --- | --- | --- |
| Première approche d’attachement | A1 | L1, action 1 |
| Coût et pièce courante pendant le préfixe | A360–362 | L6, actions 38–40 |
| Transfert : approche, prise, transport, dépôt | A550–556 | L9, actions 3–9 |
| Deux réfutations puis rotation sur place | A557–563 | L9, actions 10–16 |
| Livraison directe et repos | A569–577 | L9, actions 22–30 |
| Préparation du contact puis fenêtre d’un tour | A587–596 | L9, actions 40–49 |
| Dernière livraison propre | A600–608 | L9, actions 53–61 |
| Dégagement, faits historiques et fin officielle | A609–613 | L9, actions 62–66 |

Le JSON associé conserve les 210 verdicts avec chaque texte hérité, composé antérieur et composé final, les faits, références, localisateurs natifs, différences et cas/tests proposés. La revue finale ne modifie ni les commandes ni le choix, le garde ou la progression.
