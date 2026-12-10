# TRIA — correctif propre après le ledger 9b

Le ledger `tria-9b66471f-field-review.{md,json}` reste figé sur le reçu natif `9b66471fdae9020a0db9c597f8833c41bc6ca8e6`. Le présent dossier décrit le correctif candidat et sa validation locale sur les mêmes observations publiques. Il ne remplace pas le prochain rejeu complet depuis le niveau 1.

## Résultat local

Les **104 retours propres sont mesurés**, au lieu de 72. Les **32 sélections** rejetées par la comparaison des panneaux sont récupérées ; les **19 apprentissages** conservent désormais le déplacement réel du marqueur. Les cinq témoins de fin restent A29/f9, A33/f3, A64/f9, A87/f18 et A119/f54.

Les **17 Why propres réservés** ont été repris à partir du vrai départage du producteur. Le premier placement différent, ses deux destinations et le coût égal sont capturés au moment où `byPlacement` tranche. Le choix et sa mémoire restent identiques. Le lecteur voit ainsi quel placement départage les arrangements et pourquoi le but d’une pièce peut changer après le retour suivant.

**18/18 tests passent.** Ils couvrent les 104 hooks de retour, puis un vrai cycle de **15 retours publics d’amorçage + 104 appels propose/record**. Pour chacune des 104 actions propres, la commande, le choix (hors métadonnée explicative) et les acquisitions sont identiques au reçu. Le cycle effectue **split/hydrate avant et après chaque action**. Il vérifie les propriétés absentes et rejette explicitement un argument de départage contenant `undefined`. Le test reproduit le risque concret de persistance signalé sur KATA ; il ne se limite pas au texte rendu.

Le `diff --check` ciblé réussit. Le **typecheck ciblé** sur les deux sources a été tué avec **code 137**, sans diagnostic : aucun verdict de typage local n’est revendiqué. Le typage global reste au CI du gel de root.

## Ce qui change, et pourquoi

### Sélection avec des panneaux différents

`compatible` conserve le plateau, la taille, la grille, le terrain et le modèle comme garde d’identité. Une sélection peut exposer une autre liste de panneaux ; c’est précisément ce que montre le reçu pour 32 actions. La pièce sélectionnée et toutes les autres positions sont remesurées. L’apprentissage et le placement conservent le garde strict sur les panneaux.

À **A34**, trois panneaux sans marque deviennent deux panneaux actifs. Avant : « The landing of the selected piece remains unconfirmed. ». Après : « The selection moved to row 9, column 8. All 6 pieces kept the positions. The panels of the control showed 2 marks. ». La sélection visible et les six pièces fixes répondent au Check ; le changement de panneaux ne masque plus ce résultat.

À **A88**, même correction pour la pièce violette r8c11, neuf pièces préservées et deux marques visibles. Un retour vraiment vide ou provenant d’un autre modèle conserve « The selection remains unconfirmed. ».

### Déplacement du marqueur pendant l’apprentissage

Le nouveau champ optionnel `markerBefore` est mesuré dans le raster avant. Le champ existant `returned.marker` vient du retour effectivement observé. Le lecteur reste compatible avec les anciens faits v1 ; un vieux fait sans origine du marqueur n’invente pas cette origine. Le test A17 montre qu’un marqueur demandé erroné ou une origine erronée dans le layout retenu ne remplacent pas les valeurs mesurées.

À **A17**, le proposé 9b montrait seulement la pièce r3c15→r3c16. Le candidat ajoute : « The mark of the control moved from the cell of the panel at row 2, column 2 to the cell of the panel at row 2, column 3. ». Il conserve ensuite le déplacement de la pièce et les deux autres pièces fixes. À **A33**, ce résultat reste présent à côté du témoin de fin, frame 3.

### Départage concret et changement de destination A110→A111

Le booléen `arrangementTie` disait seulement qu’un coût égal existait. `arrangementComparison` conserve désormais le premier écart réellement utilisé, avec la paire préférée, la paire concurrente, le coût, la position sélectionnée et ses deux destinations éventuelles. Les absences sont `null` ou omises ; aucune propriété nouvelle n’est laissée à `undefined` dans le choix persistant.

À **A97**, les deux arrangements demandent 15 clics. Le premier écart concerne la pièce violette r8c2 : sa destination r6c9 précède r6c11 en ordre ligne/colonne. Cela remplace les deux phrases abstraites de 9b sur « the position of each piece before the destination of each piece » et « first mismatch ».

À **A110**, la pièce violette r8c2 est le premier écart ; le départage lui attribue r6c9. Le clic la fait atterrir r14c9. Son résultat décrit désormais **le trajet planifié au conditionnel** : « The planned route would require 1 remaining click toward row 6, column 9. ».

À **A111**, la comparaison est refaite depuis les positions courantes. La pièce maintenant première au départage est **l’autre pièce violette, r8c3**. Les deux arrangements demandent encore six clics ; r6c9 est attribuée à cette autre pièce. La pièce sélectionnée en r14c9 reçoit donc **r6c11**, tandis que le trajet concurrent la conduirait à r6c9. Le Why montre ces deux éléments concrets. Il n’invente pas un obstacle ni une nouvelle règle, et ne crée aucune mémoire parallèle du trajet précédent.

Le reste du Why conserve le prochain atterrissage et la destination de trajet distincts. Le Check ne change sur aucune action. Pour une alternative qui laisse la pièce sélectionnée à sa place (A26), le texte dit qu’elle la conserverait là, et ne décrit pas un déplacement fictif.

## Étendue des deltas et limites

Par rapport à 9b : **17 Why**, **0 Check** et **64 Observed proposés** changent (32 sélections, 19 apprentissages et 13 descriptions conditionnelles d’une étape restante). Tous les textes exacts, les faits utilisés et les offsets/SHA256 des observations sont dans le JSON joint.

Le dossier natif de test garde les 119 paires de rasters stables et toutes les frames des fins nécessaires. Les anciens paquets d’animation précédant l’action et les paquets non terminaux inutilisés par ces fonctions sont omis pour borner la mémoire locale ; leur nombre et leur SHA256 sont conservés, avec les locateurs de l’audit brut qui contient le paquet complet. Les numéros des cinq frames terminales restent ceux des paquets d’origine.

Le cycle propose/record utilise les retours retenus ; **ce n’est pas un nouveau parcours du moteur du jeu**. Le rejeu natif complet et l’admission des champs attendent le gel de root. La note **2,8/5 sur le seul périmètre 9b relu** reste inchangée, avec **zéro admission en blanc**. Les quinze actions communes A1–15 ainsi que le raccord du rendu restent dans le dossier commun.

## Tests à inclure dans le gel

```sh
node --test tests/sic-observed-actuator-explanation.test.ts tests/sic-observed-actuator-native-return.test.ts
```

Les cas négatifs couvrent : image de sélection manquante/petite, modèle d’un autre plateau, transition non gagnante, autre pièce déplacée, changement de panneaux pendant l’apprentissage, marqueur demandé erroné, origine de marqueur erronée dans le layout, lecture d’ancien v1, mauvais beforeRef, absence de frames terminales et retour déjà passé au plateau suivant. Le compteur seul ne produit aucun atterrissage ni correspondance avec l’exemple.

## Prochaine action exacte

Root : sauvegarder les blobs sur la branche dédiée, ajouter `tests/sic-observed-actuator-native-return.test.ts` à la série ciblée, puis rejouer **TRIA depuis le niveau 1**. Vérifier **6 niveaux/119 actions** et les neuf contrôles face à F. Relire les 17 Why et 64 retours proposés sur le nouveau SHA ; conserver les locateurs du ledger 9b pour le delta. Ouvrir particulièrement **A17, A25, A26, A34, A88, A97, A110, A111, A119**, et la 54e frame d’A119. La revue GMAP finale sur `2d56bdb4` vient ensuite.
