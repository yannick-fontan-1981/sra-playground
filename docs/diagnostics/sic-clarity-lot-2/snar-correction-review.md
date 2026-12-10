# SNAR — correctif des liens de décision après la revue a738

Statut : **correctif propre préparé ; 15 tests de clarté réussis ; rejeu natif à faire**. La revue source a738 et sa note 3,3/5 restent inchangées dans [snar-review.md](./snar-review.md).

## Ce qui change et pourquoi

L’attente puis le passage d’A8–11 étaient justifiés avec la seule position courante de l’obstacle. Le choix réel utilise aussi le dernier mouvement retenu. Le producteur conserve désormais son origine, sa position, les deux références d’observation et le prédicat d’approche exact. Une position identique peut donc recevoir deux raisons différentes si le mouvement antérieur change. Les références sont capturées lors de l’acquisition réelle ; elles ne sont pas reconstruites à partir des numéros d’actions ou des textes.

Pour les passages temporisés, les trois ensembles sont séparés : **obstacles présents, patrouilles présentes, positions prévues**. A104 ne doit plus présenter une occupation réelle comme une projection. Les deux points réellement testés par le garde — entrée éventuelle et destination — restent disponibles. Un évitement retenu pour un préfixe est attribué au mouvement initial, notamment A159.

L’acquisition conserve aussi le dernier essai d’entrée refusé lorsqu’elle écrit effectivement cette entrée comme mur dans la carte du modèle. Le lien n’est émis que pour la décision immédiatement suivante : même retour acquis, même origine, autre entrée retenue et exclusion encore présente dans la carte. La phrase dit que la carte exclut cette entrée ; elle ne déclare pas une règle permanente du jeu. Tout nouveau retour efface ce témoin transitoire.

Autres corrections propres :

- Le Check d’une entrée connue demande de nouveau que la suite reste ouverte, en gardant la comparaison à la carte.
- Une flèche non mesurée conserve l’alternative « reste **ou** continue » au moyen du lien `or` déjà présent dans la grammaire.
- A142 prépare le prochain segment conservé, [9,7], au lieu de réannoncer l’entrée de la cellule [8,7] déjà occupée. Le nombre de cellules inconnues des cinq prochains segments vient de la condition de scan effectivement calculée.
- « distance of the marked exit » devient une relation directe entre commande, pièce et destination ; un détour garde sa finalité explicite.
- Une attente avec Space annonce une réserve positive et demande son recomptage ; seule une direction vers un mur annonce la préservation attendue de cette réserve.
- A144–146 parlent de l’intervalle retenu entre déplacements et du nombre de commandes restantes. Les commandes suivantes ne présentent plus la position initiale de l’obstacle comme une nouvelle observation.
- Un maintien ne consomme plus artificiellement un segment de déplacement dans les faits narratifs `remainingRoute`.

## Périmètre du code

Fichiers propres : `src/sic/navigate-revealed-grid.ts`, `src/sic/choice-revealed-grid-rationale.ts`, `tests/sic-revealed-grid-clarity.test.ts`, `tests/sic-navigate-revealed-grid.test.ts`.

Les corps de **choose, chooseTimed, chooseWithPulseReserve, route, guardedHold, knownWalkCell, selectedNavigationPath, navigationDestination, guardedExitAfterProbe** ont été comparés et sont inchangés. Les écritures de carte existantes conservent exactement leur garde. Les ajouts à l’état sont des références et un témoin narratif transitoire ; aucune commande, route ou politique de sélection n’est changée. La grammaire, le rendu, les producteurs communs Observed et le registre d’admission restent intacts.

## Contre-exemples et validation

Les **15 tests** du producteur passent avec les vraies fonctions de grammaire et de capture, à partir de onze dépendances exactes de la source a738. Le petit chargeur local utilise `node:module.stripTypeScriptTypes` pour charger ces fichiers TypeScript ; aucun vocabulaire ni moteur de rendu n’est simulé. Ce test ne remplace pas le typage complet du dépôt.

Les variations causales couvrent notamment :

- même obstacle courant [4,3] et même traversée [4,2], mouvement antérieur opposé : menace projetée puis garde levé ;
- une valeur `approaching` contradictoire avec le mouvement ou une référence absente refuse la justification ;
- occupation par obstacle, occupation par patrouille et projection seule restent distinctes sous le même nom de branche ;
- un témoin de refus sans le bon retour, avec une autre origine, visant encore la même entrée ou réutilisé dans un préfixe est refusé ;
- la cible sentinelle d’une pulse ne devient pas un nouvel objectif de déplacement ;
- une attente Space avec réserve positive ne peut annoncer sa préservation ;
- une commande ultérieure de maintien ne réaffirme pas la menace initiale au présent ;
- A163 garde le suffixe final sans réutiliser le compteur initial de cellules inconnues.

Un **quatrième test d’acquisition** a été ajouté au fichier de famille : l’entrée refusée porte les références avant/après exactes, puis un nouveau déplacement acquis efface ce témoin. Les trois tests existants de cette famille sont conservés. Ces quatre tests et le typage complet restent à exécuter par le CI du dépôt. Les quatre fichiers ont passé l’analyse syntaxique TypeScript de Node.

Les journaux locaux sont dans `/tmp/sic-snar-revision/clarity-tests.log`. La CI doit conserver le journal complet et les nouveaux reçus en artefacts.

## Exemples composés avant rejeu

Les extraits suivants sont rendus par la grammaire réelle à partir des faits a738 avec les nouveaux champs proposés. **Ce ne sont pas des reçus natifs du correctif.** Le JSON [snar-correction-examples.json](./snar-correction-examples.json) conserve faits et références. Le cas A8 ne reçoit pas de mouvement reconstruit à partir des anciennes phrases : seul le nouveau rejeu doit fournir le témoin interne manquant.

| Action | Ancien composé | Nouveau candidat projeté |
| --- | --- | --- |
| A11 Why | « The cell at row 3, column 5 is a measured opening. This move reduces the distance of the marked exit… » | « The return of action 10 showed that the tracked obstacle moved from row 3, column 5 to row 4, column 5. The retained motion does not project the obstacle onto the next crossing at row 3, column 5. » |
| A104 Why | « The projected obstacle threatens the next crossing at row 7, column 6. » | « The observed obstacle occupies the next crossing at row 7, column 6. » |
| A111 Check | Questions séparées « remains » puis « continues ». | « Check whether the controlled piece remains at row 6, column 10 or the controlled piece continues in the indicated direction. » |
| A142 Why | « …to prepare the entry of the cell at row 8, column 9. » | « …to prepare the entry of the cell at row 8, column 10 to approach the marked exit at row 2, column 15. » |
| A159 Why | « The projected obstacle threatened the earlier landing… » | « The observed obstacle occupied the earlier crossing at row 4, column 12. The initial move of the selected route avoids the earlier landing… » |

Le témoin interne d’A8 manque dans l’ancien certificat ; les coordonnées d’une action de préfixe peuvent elles-mêmes appartenir au début du plan. Aucun numéro de révision ne devient artificiellement un numéro d’action. Les numéros affichés dans ces exemples passent par le même garde de capture que le moteur.

## Prochaine action exacte

Publier ce correctif sur la branche du lot, exécuter le typage complet et les deux fichiers de tests, puis **SNAR seul depuis L1 jusqu’à ses 163 actions / 6 niveaux**. Comparer trace et préfixes à F. Relire tous les Why/Check modifiés et les captures des transitions A8–11, A33–34, A57–60, A67–72, A80–88, A102–104, A112–127, A139–149, A158–163. Vérifier particulièrement la provenance réelle du mouvement d’A8, le témoin de refus et la distinction occupation/prévision d’A123/A158.

Observed demeure orange selon la revue a738. Une note révisée ou une proposition d’admission doit attendre cette lecture native ; la réussite des quinze tests ne suffit pas.
