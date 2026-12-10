# GMAP — revue finale db100123

## Résultat et source exacte

**6 niveaux, 69 actions, parcours identique à F.** La correction d'A66 distingue désormais **une connexion ajoutée mesurée** de **neuf connexions seulement possibles**, sans modifier les faits conservés, le prochain choix ou les acquisitions.

Source : `db10012306fd4073935c873605ff823b8c02942f`, branche `codex/sic-clarity-lot-5`. Run `48486866050`, job `148947813644` ; **41 tests ciblés réussis, zéro échec, typage réussi**, dont les deux fichiers GMAP. Les neuf contrôles natifs sont vrais. Répartition des actions : `[5,7,17,9,14,17]`. Trace : `cea526e2d85a7b93147a0de7ade55c55814344b4a069ca0921edb143ee4683f2`.

Le ledger de `2d56bdb4` conserve sa réserve A66. Le présent ledger qualifie la nouvelle source ; il ne réécrit ni 2d ni 7f.

## Comparaison et verdicts séparés

Toutes les 69 paires ont été comparées à 2d. **Seul le retour proposé d'A66 change.** Les 207 formulations héritées, les 207 textes composés courants, les 69 commandes, choix, faits de retour, preuves, listes de citations et les 138 références avant/après sont identiques.

La récupération en CI a re-haché **138 lignes d'audit 2d/db100**. Les 69 paires complètes de preuves avant/après, images publiques et animations, palettes, commandes et métadonnées de preuve sont identiques. Les tests de la correction couvrent la partition des connexions, les clés orientées répétées ou inversées, le refus de faits qui effacent l'incertitude et le prochain ACTION1 inchangé.

| Champ | Candidats relus sans perte utile | Orange ou absent |
|---|---:|---:|
| Why courant | 60 | 9 communs |
| Check courant | 60 | 9 communs |
| Observed courant | 0 | 69 |
| Observed proposé propre | 60 | 9 absents, producteurs communs |

**Note inchangée : 2,9/5**, strictement pour les **69 actions / 207 champs composés courants**, avec 60 retours proposés revus séparément. Ces derniers ne sont pas crédités comme s'ils étaient déjà raccordés à l'affichage. La couverture structurelle recalculée est **17 moments sur 18, 12 variantes** ; elle décrit une présence de faits, pas une qualité éditoriale ni une admission blanche. **Zéro nouvelle admission blanche automatique.**

## A66 — répondre à la question, conserver l'incertitude et autoriser l'étape suivante

### Why de la même action

Hérité :

> Right leads to the yellow marker matching the start on the chart from the room inferred at row 20, column 48 on the chart.

Composé :

> The map predicts that Right would reach the yellow mark at pixel (54, 20) from the inferred room at pixel (48, 20). The yellow mark at pixel (54, 20) matches the initial mark.

La prédiction porte sur une salle inférée de l'ancienne carte. Elle reste présentée comme une prédiction.

### Check de la même action

Hérité :

> Check whether this last connection advances the game, and look for a position mark that confirms the landing.

Composé :

> Check whether the game records level completion. Check whether a visible position cue confirms the landing at the yellow mark at pixel (54, 20).

Les deux questions restent indépendantes : le compteur a-t-il avancé, et une marque de position confirme-t-elle l'arrivée ?

### Observed : détail hérité, défaut 2d et correction db100

L'héritage gardait le recalage et les nouvelles coordonnées :

> Aligning the charts on the starting mark at row 36, column 13 matches 18 visible connections. The position mark confirms the room at row 21, column 48 on the returned chart. This is the room previously projected at row 20, column 54 on the earlier chart.

Le composé courant ne garde que :

> 1048 pixels changed.

La proposition 2d expliquait la continuation, mais disait trop fortement :

> The returned map showed 6 additional rooms and 10 additional connections.

Les faits contiennent dix liens ajoutés non orientés. Un seul, `[47,20]↔[52,20]`, possède l'annotation orange mesurée `12`. Les neuf autres ont l'annotation `-1` et figurent parmi dix-huit clés orientées de `revelation.unconfirmed`. Les compter comme dix connexions visibles supprimait une distinction réellement utilisée par SIC.

La proposition native db100 dit maintenant :

> The game did not record the completion of level 6. The returned map showed 6 additional rooms and 1 additional connection. 9 possible connections remain unconfirmed. The alignment of the maps at the initial mark at pixel (13, 36) matches 18 visible connections. The returned position cue confirms the room at pixel (48, 21). The room at pixel (48, 21) matches the projected room at pixel (54, 20) on the earlier map. SIC keeps 2 open connections and 2 recorded visits for the next route. The color of the orange mark at pixel (48, 16) matches the color of the unverified connection. The visible slots do not contain orange. Up can begin the route of 1 move from the room at pixel (48, 21) to test the orange mark at pixel (48, 16). The route includes an unconfirmed connection.

Le résultat répond dans l'ordre aux questions du lecteur : le niveau continue ; de la carte supplémentaire est disponible ; certaines connexions restent seulement possibles ; le recalage explique pourquoi les coordonnées de la même salle changent ; les deux ouvertures et les deux visites restent acquises ; la marque orange absente des slots autorise ensuite le test Up. La route vers cette marque reste explicitement non confirmée.

La phrase est exactement celle attendue par le correctif et obtenue au rejeu. **A66 devient candidat validé pour le retour proposé**, sans changer le verdict orange du composé courant ni celui conservé dans le ledger 2d.

### A67 — la suite réellement choisie

Le prochain choix demeure **Up**, vers la marque orange au pixel (48,16). Son Check demande le passage par la connexion suggérée et l'apparition d'orange dans un slot. Le retour mesuré est :

> Orange appeared in the slot at pixel (38, 57). The appearance of orange supports the predicted arrival at the orange mark at pixel (48, 16). SIC can test the orange connection between the room at pixel (48, 21) and the room at pixel (53, 21). The return does not confirm that the orange connection is open.

Le gain du slot est nommé ; l'ouverture de la connexion orange n'est pas supposée acquise. Le texte relie ainsi ce qui vient d'être appris au prochain test autorisé.

## Autres acquis préservés

**L1 A3→5.** La consommation cyan est reliée au slot disparu et à la frontière droite passée de 66 à zéro pixel cyan. A4 garde les deux salles possibles ; A5 précise depuis laquelle l'arrivée peut se produire dès ce geste et ne conclut pas à une localisation que l'animation ne confirme pas.

**Révélations A33, A42, A47 et A56.** Le niveau n'est pas terminé ; les nouvelles salles et connexions mesurées sont décrites, les acquis restent conservés et la prochaine marque à tester est située. Le comptage de leurs connexions reste respectivement 8, 6, 8 et 12. Les trois recalages ordinaires A44/A49/A58 n'inventent aucune extension.

**L6 A69.** La fin de niveau ne devient pas une preuve d'atterrissage :

> The map predicted that Right would reach the yellow mark at pixel (53, 21) from the room at pixel (48, 21). The game recorded the completion of level 6. The official advance suggests that the arrival at the yellow mark at pixel (53, 21) can complete level 6. The returned animation showed 2 alternating views. The return does not confirm the landing at the yellow mark at pixel (53, 21).

La planche montre les deux vues alternées de la transition. Le texte garde donc l'hypothèse sur le marqueur et la limite de la preuve, conformément à l'héritage.

## Preuves visuelles et portée

La [planche finale GMAP](images/gmap-final-revelations.png) a été ouverte : **A33, A42, A47, A56, A66 et A69**, avec leurs vues publiques et recadrages natifs. Elle porte le SHA db100 ; SHA-256 image `cd2f25672be101df1f4dff651c9ea5dc187212e837d63c3d4ec41b489bf03991`.

La lecture visuelle vérifie le retour de la carte, ses marques et la transition finale. La partition 1 connexion mesurée / 9 possibles provient des faits de géométrie et de leurs annotations ; elle n'est pas une interprétation d'une seule image miniature. Les autres actions ne sont pas déclarées fraîchement inspectées : leur preuve complète est comparée exactement à 2d, et leurs verdicts viennent des revues complètes antérieures.

Artefact final : `16373074394`, **28 941 493 octets** ; SHA-256 ZIP `936bad451f31f2fdb9b8d1d8149b09171d2c0144b5ea33ec11699de5f9e77edb`.

Ancre A66 :

- Audit `lot5-artifacts/series-7b-final.jsonl.audit.jsonl`, offset `170658973`, 485954 octets, SHA-256 `dc14f01713f62cd6388264589b95a19fa76ee25b0aefdfe6a5ffaa2601a2db6e`.
- Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:66:frame:5c0c6ea84d9f4d7b`.
- Après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:67:frame:2d9bf7c54a09cfdf`.
- Faits : `observationFacts.revelation.{addedRooms,addedConnections,links,unconfirmed,probes}`, recalage, deux ouvertures et deux visites conservées.

Le JSON contient les 69 paires complètes, les locateurs courants, les comparaisons 2d/db100, les verdicts indépendants et les comptes recalculés.

## Prochaine action exacte dans Playground

| Niveau | Action globale | Geste dans le niveau | Question à relire |
|---|---:|---:|---|
| 1 | 3→4→5 | 3→4→5 | Consommation cyan, deux positions possibles, arrivée conditionnelle. |
| 4 | 33→34 | 4→5 | Le niveau continue : quelle carte a été ajoutée et quel test devient possible ? |
| 5 | 42→43, 47→48 | 4→5, 9→10 | Recalage, acquis conservés, prochaine marque située. |
| 6 | 56→57 | 4→5 | Nouvelle carte et prochain test cyan. |
| 6 | 66→67 | 14→15 | Une connexion mesurée, neuf possibles, puis gain orange nommé. |
| 6 | 69 | 17 | Deux images alternées : compteur avancé, atterrissage encore non confirmé. |

Le périmètre propre est prêt pour le rapprochement commun. Les **actions 13 à 21 (niveau 3, gestes 1 à 9)** appartiennent aux producteurs communs et gardent leurs réserves. À l'intégration, conserver chaque champ hérité en orange tant que son nouveau texte ne passe pas la comparaison indépendante. Aucune nouvelle exécution GMAP n'est nécessaire pour la source relue ici.
