# SNAR — figer la preuve du dernier mouvement d’obstacle

## Reçu déclencheur

Source native **613e24d6e7282022f69b0029a8352297a895907f**, run **48497681757**, job **148983920405**, artefact **16377702153**, digest **d006461328e56b30f83d86944bc30bf405789e9ac55c073d5940a7d54db3ac58**. Le parcours depuis L1 termine les six niveaux en 163 actions ; trace **40b06f85374db265048d2038dc306694100f2092255abc2059fea4e09f79169b**, préfixes **16/24/23/36/35/29**, identiques à F. Le correctif JSON précédent est donc vérifié. Ce succès de parcours ne qualifie pas les textes ci-dessous.

## Lacune temporelle propre

La capture classique à un obstacle conserve correctement la position précédente et sa référence avant mouvement, mais utilisait `readingRef`, actualisé à chaque retour, comme référence après mouvement. Une attente immobile déplaçait ainsi la date de la preuve. Le suivi de plusieurs obstacles conserve déjà ses deux références et reste inchangé.

| Action | Composé natif 613e | Fait réellement acquis | Correction proposée |
| --- | --- | --- | --- |
| A8 | “The return of action 7 showed that the tracked obstacle moved from row 5, column 5 to row 4, column 5.” | Le mouvement apparaît pendant A6. A7 révèle la carte et conserve l’obstacle au même endroit. | Conserver la référence acquise après A6 ; A7 demeure la lecture courante, sans devenir la preuve du déplacement antérieur. |
| A10 | “The return of action 9 showed that the tracked obstacle moved from row 4, column 5 to row 3, column 5.” | Le mouvement apparaît pendant A8. A9 conserve cette position. | Conserver la référence acquise après A8. |

À A8, la paire native erronément datée est `revision:6:frame:23df4de1fdb8fddf` → `revision:8:frame:7228eedda2d6d0ea`. La preuve de déplacement s’arrête en réalité à la référence après A6, conservée dans la paire de retour A6. À A10, la capture native donne `revision:8:frame:7228eedda2d6d0ea` → `revision:10:frame:9b7bdf4e616e3a8c` ; la preuve s’arrête après A8. Le préfixe complet des références est `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:`.

Les images sources A6/A7/A8/A9/A10/A11 ont été réellement inspectées depuis les retours conservés, avec l’exporteur publié inchangé. Les 163 plateaux et les 163 paires de crops de 613e ont les mêmes hashes que le reçu a738 ; aucune nouvelle campagne n’a été créée pour ces images. Les Why A8/A10 de 613e restent orange.

## Modification et contre-exemple

Le producteur ajoute `previousObstacleAfterRef` à son état propre. Cette valeur et `previousObstacleRef` sont écrites ensemble lorsque la position d’obstacle change, puis restent figées pendant les retours qui conservent cette position. `readingRef` continue de désigner la dernière lecture. La capture narrative emploie ces trois dates selon leur rôle : ancien déplacement, observation courante, prédiction retenue.

Les deux chemins d’acquisition, natif et rappel, conservent la même règle. Les absences restent des `null` explicites pour respecter la validation JSON native ; aucun `undefined` n’est introduit dans l’état retenu. Ni sélection, ni simulation, ni garde, ni mouvement choisi ne change. La grammaire, le rendu, Observed et le registre commun restent intacts.

Le contre-exemple ajouté à `tests/sic-navigate-revealed-grid.test.ts` acquiert un déplacement, puis deux retours immobiles. Il vérifie que la lecture avance, que les références avant/après du mouvement restent fixes, que le producteur cite effectivement cette paire et que le chemin rappel conserve la même preuve. Il vérifie également la sérialisation canonique de l’état. Il s’ajoute aux quatre tests de famille ; les quinze tests du composeur restent inchangés.

La syntaxe TypeScript est vérifiée avec le parseur TypeScript natif de Node. Le typage complet, les cinq tests de famille et le rejeu L1 du correctif restent à exécuter en CI sur le futur SHA. Aucun test de famille non exécuté localement n’est présenté comme réussi.

## Reprise exacte

Root publie ces trois blobs sur la branche du lot, puis rejoue SNAR depuis L1, éventuellement dans la petite série de deux jeux avec SK48. Comparer les 163 actions, les six préfixes et les retours à 613e/F. Relire les seuls champs modifiés, en priorité A8/A10 : aucune phrase ne doit imputer un mouvement au retour immobile suivant ; les références doivent rester antérieures à la décision. La note complète 613e sera conservée comme note de son propre périmètre, sans crédit anticipé de ce correctif.
