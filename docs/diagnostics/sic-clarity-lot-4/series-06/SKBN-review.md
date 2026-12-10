# Série 6 — SKBN : reprise

## État et périmètre

- Historique F : source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`, 6/6 depuis L1, 109 actions, aucune récupération.
- Trace : `ded1c3193dd7c147bb0bbe0a8a1bcc41a96a5a17029fc134a1c999d9970fad9e`.
- Comparaison branche : `822f7bb72ed008baf0704e9d6761283b1546147c` ; blobs F/branche identiques pour `transport-contact.ts`, `choice-access-rationales.ts` et `resolution-reasoning.ts` (hashes dans le JSON).
- **62 actions / 186 champs relus dans l’ordre : L1 A1–22, L5 A70–90, L6 A91–109.** Les trois niveaux sont lus intégralement. L2–L4 A23–69 restent hors de cette revue.
- 15 lignes natives vérifiées par offset/longueur/SHA256 ; six triptyques inspectés A1/A5/A22/A89/A90/A109.
- Aucun producteur partagé modifié, aucun nouveau replay.
- **Why 0/62, Check 0/62, Observed 0/62 éligibles ; 186 champs hérités orange.** Aucun registre d’admission modifié.
- Note **1,8/5 sur ces trois niveaux seulement** : clarté 2 ; fidélité 3 ; continuité 1,5 ; utilité des preuves 2,5 ; couverture décisive 0 (0/8 moments : A1, A5, A22, A70, A89, A90, A91, A109). Tous leurs champs Check sont absents. L’ancien compteur mécanique 0/14 sur tout F est conservé séparément et ne signifie pas que les niveaux intermédiaires ont été relus.
- Prochaine action exacte : intégrer le cas A1→A6 dans le producteur commun, en conservant case de préparation, pièce, destination immédiate, destination finale et témoin du premier contact. Ensuite différencier Check marche/poussée et les deux sortes de retour de complétion A22/A90 versus A109. Tester puis rejouer SKBN depuis L1 après modification.
- Suite du lot : SS02, début de l’apprentissage, préparation des placements, création de support et maintien d’une commande après départ.

## A1→A6 : pourquoi le détour prépare la poussée

Ancien Why A1 : « To push the piece at row 3, column 3 toward row 4, column 3, the controlled piece needs to stand behind it at row 2, column 3. This approach takes 4 moves. The route later brings this piece to the marked site at row 2, column 6. »

Composé : « The controlled piece can approach the required position because the next push requires the controlled piece behind the movable piece and the shortest route may reach 1 of 1 occupied slots over 22 commands. »

Les données nécessaires sont déjà dans `choice.facts` : `stance=[2,1]`, `from=[2,2]`, `to=[2,3]`, `movesToPush=4`, `futureSite=[5,1]`, `shortest=22`. Elles viennent de la première poussée trouvée dans le **chemin sélectionné**, par `tracePlannedPushes`. Ce n’est pas une cible ajoutée a posteriori.

Le bleu contrôlé commence sous la pièce jaune. Le parcours A1→A4 le mène derrière elle, au-dessus ; A5 la pousse vers le bas. Le détour sert donc une orientation précise, pas seulement une « required position ». Why perd toutes les coordonnées et le compte des quatre mouvements de préparation. Répéter le coût global n’aide pas à distinguer cette préparation de la suivante.

A1 Check hérité nomme l’arrivée du bleu en ligne 4, colonne 4 et l’immobilité des autres pièces. Le Check composé est absent. Observed devient « 62 pixels changed » au lieu de confirmer cette relation.

A5 prévoit le déplacement ligne 3, colonne 3 → ligne 4, colonne 3 sans encore occuper la marque ; A6 poursuit la poussée. Les faits passent de `learned=false` à `true`, mais le composé ne nomme pas le retour qui a mesuré le contact. Le reçu A5 et son image montrent le bleu occupant l’ancienne case de la pièce jaune et la jaune une case plus bas. Il faut retenir la référence exacte de cette mesure pour le lien A5→A6.

## A7→A22 : garder la pièce et le site visés

Après deux poussées vers le bas, A7→A12 contourne la pièce pour la pousser vers la droite ; la position nécessaire change en ligne 5, colonne 2. A14→A15 prépare ensuite une poussée vers le haut ; A19→A20 prépare la dernière poussée vers la droite.

Le candidat répète les mêmes deux propositions génériques alors que `stance`, `from`, `to`, `movesToPush` et `futureSite` changent correctement. Le lecteur doit retrouver seul la bonne pièce et comprendre que « behind » change de côté selon la poussée prévue.

À **A22**, l’ancien Observed ne prétend pas voir la dernière marque occupée : l’unique image retournée montre déjà L2. Il distingue 0/1 marque occupée avant le clic, l’alignement final, un précédent de poussée et une occupation finale **non vérifiée**. Le composé ne garde que « SIC completed level 1. » L’image A22 et `nativeCheck.reason=official_boundary`, `matched=null` confirment cette limite. Un test d’intégration doit préserver cette incertitude, même si la progression officielle est certaine.

## L5 A70→A90 : trois marques et changement de famille

A70→A72 prépare puis pousse la pièce située ligne 3, colonne 5 vers le bas. A73→A79 effectue sept déplacements pour préparer l’autre pièce ; A80 remplit la marque ligne 2, colonne 3, faisant passer 0 à 1/3. A81 prépare une autre pièce. A82→A87 prépare puis déplace la pièce du bas vers la gauche. A88 remplit la deuxième marque en haut : 1 à 2/3.

Les Why perdent le lien concret entre la préparation et la pièce qu’elle sert. Les Observed comptent des pixels et ne rendent pas les marques supplémentaires.

**A89/A90 changent de `sic_transport_contact` à `sic_learn_transport_access`**. A89 descend le bleu pour le mettre à droite de la dernière pièce jaune ; A90 prévoit de la pousser vers la marque à gauche. Le certificat a `shortest=null` et `learned=false`. Ce drapeau signifie que le producteur local n’a ni `pushRef` ni direction retenue ; il ne prouve pas une absence globale de mesure. Le code de complétion peut lire le témoin de l’autre famille (`readPeerPush`) pour garder le précédent de marque remplie. Ne pas transformer automatiquement ce booléen en « SIC has never seen a push ».

A90 renvoie uniquement L6 ; la dernière occupation reste non vérifiée comme à A22. L’ancien conserve 2/3 avant la poussée, la dernière pièce alignée et le précédent réel ; le composé se réduit à la complétion officielle.

## L6 A91→A109 : plusieurs préparations et vraie preuve finale

A91→A93 met le bleu à droite de la première pièce puis la pousse à gauche ; A94 remplit la première marque, 0→1/4. A95/A96 déplacent deux autres pièces. A97→A98 prépare puis remplit la deuxième marque. A99 déplace la pièce qui atteindra plus tard la marque droite. A100→A103 fait quatre mouvements pour se placer à gauche de la pièce du bas ; A104 la place sur la troisième marque. A105→A107 prépare la dernière poussée vers la droite ; A108→A109 remplit la dernière marque.

Pourquoi garde « projected » ou « model predicts », donc n’affirme pas que le résultat est déjà observé. Mais il perd la case concrète et la pièce ; Check est absent ; Observed ne donne pas les positions ni l’incrément 0→1, 1→2, 2→3.

**A109 est différent d’A22/A90** : la frame gagnante reste visible et montre les quatre pièces sur les quatre marques. Le code `record` trouve une frame de complétion avec même géométrie et occupation égale à la projection. Cette preuve permet le constat de placement simultané ; un simple compteur de niveaux ne le permet pas. Le composé « SIC completed level 6. » retire cette preuve utile.

## Cas et tests communs proposés

1. `SKBN-C1` : préparation concrète depuis le chemin sélectionné. A1–4 et A100–104, coordonnées déplacées, changement d’échelle, nombre de mouvements restant inclus sans confondre case et pixel.
2. `SKBN-C2` : poussée immédiate, marque visée et finalité ultérieure. A5 ne remplit pas encore de marque ; A94/A104/A109 augmentent l’occupation de sites précis. Conserver la portée prédictive.
3. `SKBN-C3` : témoin de poussée propre au niveau/géométrie ; différencier apprentissage local, réutilisation et preuve de l’autre famille. A5→6, A93→94, A88→90.
4. `SKBN-C4` : Check marche/poussée depuis le `TransportLeg` réel. Une arrivée de l’acteur, deux positions lors d’une poussée, immobilité des autres objets.
5. `SKBN-C5` : Observed mesuré : acteur, pièce déplacée, coordonnées, invariants et nombre de marques avant/après. Ne pas convertir une translation de motif en rôle contrôlé sans preuve.
6. `SKBN-C6` : complétion visible versus niveau suivant seul. A22/A90 gardent l’incertitude physique ; A109 cite la frame mesurée.

Les branches `onlyStart` et `vacates` sont fausses dans le périmètre relu ; aucune validation éditoriale de ces branches n’est revendiquée.

## Actions exactes à ouvrir dans Playground

Utiliser SKBN de l’historique F et la trace indiquée plus haut.

| Relation | Actions globales | Niveau / actions locales |
|---|---:|---|
| Détour, position derrière la pièce, première poussée mesurée | A1→A6 | L1 / 1→6 |
| Nouvelle préparation, même pièce | A7→A13 | L1 / 7→13 |
| Dernière poussée sans image du résultat physique | A19→A22 | L1 / 19→22 |
| Deux marques remplies, transfert de famille, dernière marque | A80→A90 | L5 / 11→21 |
| Première poussée du niveau puis marque observée | A91→A94 | L6 / 1→4 |
| Préparation de quatre mouvements puis placement | A100→A104 | L6 / 10→14 |
| Préparation finale et quatre occupations visibles | A105→A109 | L6 / 15→19 |

## Artefacts

`SKBN-review.json.gz` conserve les 186 jugements séparés et les deux textes par action. `SKBN-common-cases.json.gz` conserve les six cas, tests, certificats, preuves et offsets natifs. Les JSON complets et les 15 lignes natives restent dans la remise.

Archive `f-lot-04.zip`, artefact `16331287039`, 55 428 274 octets ; SHA256 `9e12e308c2f9d53567b91f4c26524c335fb6cbaf694f0e0469429b6b40d4377c`. Cette lecture ne constitue pas un nouveau replay de la branche.
