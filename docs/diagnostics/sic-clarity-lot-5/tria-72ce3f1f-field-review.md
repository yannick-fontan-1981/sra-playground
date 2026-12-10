# TRIA — revue finale des textes et faits, source 72ce3f1f

## Résultat et périmètre

**Les 6 niveaux et 119 actions restent identiques à F.** Les 104 retours propres sont maintenant mesurés : 47 sélections, 19 apprentissages et 38 placements. Les 32 sélections rejetées à tort ont retrouvé leur résultat ; les 19 apprentissages décrivent le déplacement réel du marqueur ; les 17 Why de départage nomment la pièce, sa position et les destinations effectivement comparées.

Source : `72ce3f1fafd481640a036b3a843b289280abccb0`, branche `codex/sic-clarity-lot-5`. Run `48485082391`, job `148941852540` ; 29 tests ciblés réussis, zéro échec, typage réussi. Les neuf contrôles natifs sont vrais. Niveaux : `[15,14,4,31,23,32]` actions ; trace `a9caf95fb7ff83ca12b79cd6cec12221b434193de9fbbe1c3106a6c144f145b6`.

Cette revue porte sur **119 actions / 357 champs courants**, avec **104 retours proposés** évalués séparément. Elle prolonge le ledger immuable de `9b66471f` ; elle ne transforme pas les propositions de retour en texte déjà affiché.

**Note : 3,0/5 pour ce périmètre courant, contre 2,8/5 sur le même périmètre 9b.** La hausse rémunère les 17 Why devenus concrets et le lien A110→111. Les retours proposés ne sont pas crédités comme s'ils remplaçaient déjà les 119 Observed génériques. Le premier niveau utilise encore des producteurs communs dont les questions et résultats perdent des détails utiles.

## Comparaison exacte à 9b

Les paires complètes des deux jobs ont été comparées en mémoire, sans exposer les journaux dans le chat :

- 119 commandes, familles et critères identiques ;
- 357 formulations héritées identiques ;
- 119 Check et 119 Observed courants identiques ;
- 119 preuves, 238 références avant/après et 119 listes de références citées identiques ;
- faits de choix identiques, sauf `arrangementComparison` sur les 17 Why ;
- anciens faits de retour identiques, sauf les 32 sélections récupérées ; `markerBefore` est ajouté et la comparaison de choix est transportée sans changer les faits antérieurs.

Les changements textuels sont exactement **17 Why** et **64 retours proposés** : 32 sélections, 19 mouvements de marqueur et 13 formulations conditionnelles de route restante. Aucun Check et aucun Observed courant ne changent.

## Verdict indépendant par champ

| Champ | Candidats relus sans perte utile | Orange ou absent |
|---|---:|---:|
| Why courant | 104 | 15 communs |
| Check courant | 104 | 15 communs |
| Observed courant | 0 | 119 |
| Observed proposé propre | 104 | 15 absents, producteurs communs |

« Candidat » signifie que le texte comparé est plus clair, fidèle aux faits retenus et traçable dans cette revue. **Aucune admission blanche automatique n'est créée.** Le raccord commun du retour et la qualification visible seront rapprochés entre les cinq lots. Les réserves de 9b restent attribuées à 9b ; le JSON conserve les verdicts de départ et les raisons de leur évolution.

## Actions décisives relues dans l'ordre

### Niveau 2, action 17 — répondre à toute la question de Check

Check demande d'observer le marqueur et le déplacement horizontal de la pièce. L'héritage disait :

> The control marker moved and the piece changed from row 3, column 15 to row 3, column 16.

La proposition 9b perdait le marqueur :

> The selected piece moved from row 3, column 15 to row 3, column 16. 2 other pieces kept the positions.

La proposition 72ce le restitue avec ses deux positions :

> The mark of the control moved from the cell of the panel at row 2, column 2 to the cell of the panel at row 2, column 3. The selected piece moved from row 3, column 15 to row 3, column 16. 2 other pieces kept the positions.

Les faits retiennent `markerBefore=[1,1]`, `returned.marker=[2,1]`, pièce `[14,2]→[15,2]`, deux autres pièces conservées. Le marqueur avant est mesuré dans l'image publique avant la commande ; il n'est pas copié depuis la cible du clic. Les 19 cas d'apprentissage sont relus, y compris le terminal A33 : sa preuve de disposition est conservée à l'image 3.

### Niveau 4, action 34 — une sélection réelle, même si les contrôles visibles changent

L'héritage localise la sélection :

> The selection moved to the piece at row 9, column 8.

La proposition 9b répondait à tort :

> The landing of the selected piece remains unconfirmed.

La proposition 72ce dit :

> The selection moved to row 9, column 8. All 6 pieces kept the positions. The panels of the control showed 2 marks.

La sélection mesurée est `[7,8]`, les six pièces gardent leurs positions et deux marques sont visibles. Le changement de panneaux est permis seulement pour un retour de sélection ; plateau, terrain, exemple et pièces restent contrôlés. A35 peut ensuite mesurer l'axe nécessaire sur les contrôles exposés. Les 31 autres cas auparavant nuls ont été comparés de la même façon.

### Niveau 6, actions 97 puis 98 — prochaine case et destination finale

À A97, la prochaine case prévue est ligne 12, colonne 11 ; la destination du plan est ligne 7, colonne 11. L'ancien retour annonçait une route restante ; le nouveau garde explicitement le conditionnel :

> The selected piece reached row 12, column 11. 8 other pieces kept the positions. The observed landing matches the next landing of the prediction. The planned destination at row 7, column 11 remains unconfirmed. The planned route would require 1 remaining click toward row 7, column 11.

A98 part bien de cette case mesurée et vise la destination du plan. Le lecteur peut ainsi distinguer ce que le geste vient de confirmer de ce qu'un geste supplémentaire devrait encore obtenir. La formulation a été appliquée aux 13 préfixes de deux clics, dont un seul change ensuite de destination.

### Niveau 6, actions 110 puis 111 — rendre le changement de plan intelligible

A110 confirme la case ligne 14, colonne 9 ; la cible ligne 6, colonne 9 demeure un plan. L'ancien retour disait :

> The remaining route requires 1 click toward row 6, column 9.

Le nouveau précise :

> The planned route would require 1 remaining click toward row 6, column 9.

À A111, les positions courantes conduisent à comparer de nouveau les dispositions. Le premier départage porte maintenant sur **l'autre pièce violette**, ligne 8, colonne 3, et réserve pour elle la destination ligne 6, colonne 9. La pièce sélectionnée peut atteindre ligne 6, colonne 11. Les deux dispositions comparées ont le même coût de six clics ; le texte expose le départage réel, pas une rationalisation à partir de la victoire finale.

Le Why de la même action dit désormais :

> Click at pixel (32, 50) should move the mark of the control from the cell of the panel at row 3, column 3 to the cell of the panel at row 1, column 1. The measured effects predict the next landing at row 6, column 11. The route of 1 click can reach the planned destination at row 6, column 11 with the measured effects. The next landing matches the planned destination. The selected arrangement minimizes the count of 6 clicks among the compared arrangements. The new comparison uses the current positions of the pieces. Each tied arrangement requires 6 clicks. The first piece with a different destination is the purple piece at row 8, column 3. Its selected destination at row 6, column 9 precedes its competing destination at row 6, column 11 with the order of the row and the column. The competing route of the selected piece would reach the destination at row 6, column 9.

Preuves : `arrangementComparison.cost=6`, premier différend `from=[2,7]`, destination retenue `[8,5]`, concurrente `[10,5]` ; pièce sélectionnée `[8,13]`, destination retenue pour elle `[10,5]`, concurrente `[8,5]`. Le retour A110 reste conditionnel ; aucune observation future n'est importée dans son explication.

Les 17 départages relus ont tous le coût annoncé, la même pièce au premier différend et l'ordre ligne puis colonne réellement utilisé. A26 est traité comme une alternative qui **garderait** la pièce à sa position, sans inventer un déplacement.

### Niveau 6, action 119 — établir la disposition avant de conclure

Observed courant :

> SIC completed level 6.

L'héritage décrit l'animation gagnante ; la proposition ajoute la case obtenue, les pièces préservées et l'image témoin :

> The selected piece reached row 6, column 10. 8 other pieces kept the positions. The observed landing matches the next landing of the prediction. The selected piece reached the planned destination at row 6, column 10. The relative positions of the pieces match the visible example at frame 54. The game recorded the completion of level 6.

Les cinq fins propres utilisent les mêmes images témoins qu'en 9b : A29 image 9, A33 image 3, A64 image 9, A87 image 18 et A119 image 54. Les positions relatives et les couleurs mesurées y reproduisent exactement l'exemple. Le compteur officiel est cité séparément. A119 termine le jeu dans le même epoch ; un changement d'epoch n'est donc pas imposé comme condition de preuve.

## Première lacune restante et intégration commune

La première lacune reste **niveau 1, action 1**. Le Why de field-repair ne garde pas la cellule et les correspondances concrètes de l'héritage, Check est absent et le résultat devient « 39 pixels changed. » Il faut conserver le fait que le remplissage noir prévu n'est pas apparu, avec les régions inchangées et modifiées.

Les actions communes sont A1 field-repair ; A2–5, A7, A11–13 et A15 cavity-access ; A6 et A8–10 public-input ; A14 prepared-effects. Elles restent orange. A14 demande une mesure de Right seul, alors que son héritage mentionne deux essais : le futur raccord doit retrouver le moment de publication de la comparaison, pas la présenter comme le constat immédiat d'un seul geste. A15 doit garder « exact winning condition remains open » malgré l'avance du niveau.

## Portée visuelle et empreintes finales

La récupération du run `48486866050`, job `148947813644`, a **re-haché les 238 lignes d'audit 9b/72ce**. Les 119 paires de preuves avant/après, images publiques et animations, palettes, commandes et métadonnées de preuve sont entièrement identiques entre les deux sources. Les 119 recadrages de preuve actuels sont localisés ; aucune action n'est dépourvue de locateur. Cette vérification a été exécutée en CI, pas dans l'environnement local indisponible.

Les deux planches actuelles ont été ouvertes et relues : **A16, A25, A26, A33, A64, A87, A97, A98, A104, A110, A111 et A119**. Elles montrent 24 vues de plateau et 12 paires de recadrages natifs. La sélection A16, les deux atterrissages A25→26, les routes A97→98 et A104, les deux violettes A110→111 et les témoins terminaux A33/A64/A87/A119 correspondent aux faits décrits.

- [Planches TRIA 72ce — sélection, trajet et fins](images/tria-final-part1-72ce3f1f.png), SHA-256 `f11f6f9ce4b3a5104619b75dbba2aa72e37e131b3c2b5f64a9fe100168664aa4`.
- [Planches TRIA 72ce — destinations et changement de plan](images/tria-final-part2-72ce3f1f.png), SHA-256 `f52534ba463801a0d8580a0ae158b18b4fbf5173daa554d9d96150b63892947b`.

**Portée conservée exactement :** A17 et A34 sont confirmées par les faits, les tests natifs, la comparaison brute exacte et leurs recadrages localisés ; elles ne sont pas déclarées fraîchement ouvertes dans ces planches. A29 avait été inspectée sur 9b et son image témoin est identique octet pour octet sur 72ce. Les anciennes images restent attribuées à 9b.

Cette vérification visuelle ne change pas les verdicts de champ ni la note 3,0/5. La couverture structurelle recalculée vaut **23 moments sur 31, pour 24 variantes**. Ce dénombrement mesure la présence de faits dans les canaux ; il n'est ni une note éditoriale ni une admission blanche.

Artefact natif 72ce : `16372366772`, 9172803 octets ; SHA-256 ZIP `cfdcfe1a01c2b5d4d08c85507d1092e47113e0b614dc90f55b9baf5670e8c067`. Artefact de récupération : `16373074394`, 28 941 493 octets ; SHA-256 ZIP `936bad451f31f2fdb9b8d1d8149b09171d2c0144b5ea33ec11699de5f9e77edb`.

Audit courant : `lot5-artifacts/series-47-final.jsonl.audit.jsonl`.

| Action | Niveau | Offset | Octets | SHA-256 re-vérifié en CI |
|---|---:|---:|---:|---|
| 17 | 2 | 15406983 | 205019 | `c4f1458b4cb500cd54b92b58a7edc41b0c4317c656e45543d981760d4a6981c3` |
| 34 | 4 | 20605746 | 361054 | `61df78a317ba07938686a965ac35a326bd799c560e4d866aceb9d0f3b9ed6d70` |
| 97 | 6 | 45931661 | 333030 | `f9769c29a43c59ac3712827610e5b8b998d5f72e6f7d22ab2533e139299b0238` |
| 110 | 6 | 52010540 | 436045 | `96cde780a140e520dab05a81b7c9f4aea8792caa74a5f4dfa92672a7f4eff143` |
| 111 | 6 | 52446585 | 734354 | `0fe0fe0d24760f88f16af782ca3fff4053fa4038b9a89bb71395dfec021f67fc` |
| 119 | 6 | 56524797 | 936364 | `e4efb6cba9fc1f87c0d24e876bf67c7e67503f97d1519db3575854f010ecad05` |

Les références avant/après complètes, toutes les positions et les 119 locateurs sont conservés dans le JSON. Il garde aussi l'état de la revue avant récupération et les résultats ultérieurs, sans réécrire le ledger 9b.

## Prochaine action exacte

Le périmètre propre TRIA est prêt pour le rapprochement commun ; aucune nouvelle source TRIA n'est demandée par cette revue. Dans Playground, ouvrir :

| Niveau | Action globale | Geste dans le niveau | Question à relire |
|---|---:|---:|---|
| 2 | 16→17 | 1→2 | Sélection exposée puis marqueur déplacé : le retour répond-il à chaque partie de Check ? |
| 4 | 34→35 | 1→2 | Sélection mesurée malgré le changement des panneaux, puis axe à mesurer. |
| 6 | 97→98 | 10→11 | Prochain atterrissage distinct de la destination finale. |
| 6 | 110→111 | 23→24 | Plan antérieur conditionnel, autre violette au premier départage, nouvelle destination choisie. |
| 6 | 119 | 32 | Image 54 : disposition relative vérifiée avant d'ajouter le compteur officiel. |

Lors du raccord commun, reprendre **niveau 1 A1** et **A14→15** : conserver la question concrète, le moment de publication du comparatif et l'incertitude de la condition gagnante. Why, Check et Observed sont à admettre séparément. Le texte hérité reste orange tant que le raccord commun n'a pas une preuve et une lecture suffisantes.
