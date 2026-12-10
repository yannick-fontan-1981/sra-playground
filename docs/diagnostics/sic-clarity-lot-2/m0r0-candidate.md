# M0R0 — candidat isolé pour le rapprochement commun

## État sauvegardé

Producteur actif lu sur `127b6c07d7823b3e7a0ab589dd573d70110dbf76`. Le candidat **n'est pas raccordé à l'application**. `src/sic/coupled-motion.ts`, la grammaire, le rendu et le registre d'admission restent intacts. Le patch proposé est archivé séparément ; aucune sélection par code de jeu n'est ajoutée.

Le reçu F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4` compte 6 niveaux / 210 actions, sans raison manquante ni preuve invalide/future/étrangère/non acquise. Trace F : `d52f4f1d457c15cef26f2e207f68d5aa33b6df93ca2d756f9a095580200dfa53`. La nouvelle série native commune sur `b2094b937aa7d163b4b596fdf704271511840e4f` conserve les 210 actions / 6 niveaux et la trace F (run `48477801292`, artefact `16369423354`). Cette exécution porte sur le producteur actif inchangé ; elle ne valide pas le candidat isolé.

### Pourquoi le raccord est réservé à l'intégration commune

Les 106 reçus F montrent `sic_verify_coupled_route` dans M0R0 (210 actions), COLM (6), AS66 (13), CN04 (17), GMAP (4), LS19 (1), SS01 (1), SS04 (1), TR87 (4) et TU93 (8). Modifier ses appels actifs toucherait des jeux hors du lot 2. Les modifications éventuelles de `projectRevalidatedPair`, également partagé par les projections de repli, ne sont pas incluses.

## Lacunes relues avant développement

Les notes historiques et les reçus F ont été lus avant toute composition : `candidate-f-native-receipts/M0R0.json`, `candidate-f-sampled-quality-review.md`, `candidate-f-sampled-editorial-notes-lot2.json` et les faits de `candidate-f-sampled-quality-corpus.json.gz`. L'échantillon éditorial historique porte sur A1, A125 et A210. Sa note **1,8/5 provisoire** reste inchangée et rattachée à F ; ce développement isolé n'apporte aucune nouvelle note.

- A1 ne permet pas de reconnaître les deux pièces et ne compose aucun Check. Le test de direction doit demander si chaque pièce bouge, sa distance et le sens relatif des deux mouvements, sans annoncer le résultat d'un contrôle inconnu.
- A5 décrit un espacement immédiat inchangé sans montrer l'étape qui rend le rapprochement possible. Le parcours retenu contient déjà le maintien futur de la seconde pièce, puis le premier espacement inférieur après 12 commandes. Les anciennes distances étaient exprimées en cellules alors que leurs valeurs venaient de boîtes en pixels.
- A125 conserve la condition stratégique de relâchement mais perd l'identité des passages et ne compose aucun Check. La relation 0 concerne deux bandes, aux lignes 6 et 10, colonnes 11–13. Le parcours sélectionné n'en traverse aucune avant sa réouverture ; la rencontre finale est prévue ligne 2, colonne 8, en 39 commandes incluant le geste courant.
- A210 contient une erreur causale : le champ `holder=154` désigne une pièce immobile sur une marque. Le composeur commun le privilégie et affirme qu'une plaque tient la pièce. Le plan de l'obstacle retient séparément `heldMember=1`, obstacle en cellule 169, pièces `[139,154] → [154,154]`. La collision avec l'obstacle explique l'arrêt ; l'occupation d'une plaque est un autre fait. Aucun passage n'a besoin d'être traversé dans le geste final.

## Proposition isolée

`choice-coupled-clarity.ts` copie seulement les positions, l'arrêt et les consommateurs ultérieurs déjà présents dans le parcours choisi. Il ne recherche pas d'autre route, ne modifie pas le classement et ne produit pas de preuve à partir d'un résultat futur. Les trois fonctions de localisation couvrent les boîtes en pixels, les plaques/passages et les obstacles auxiliaires. La cause physique d'un maintien reste distincte de son éventuel effet sur un passage.

Le Why et le Check sont composés séparément avec la grammaire existante. Les bandes contiguës d'un même passage sont repérées par leur première cellule visible ; leurs cellules complètes restent dans les faits source. Une fermeture non apprise conserve `may`. Une sélection encore inconnue demande un test. Les coordonnées des deux pièces et de l'obstacle sont conservées dans Check, y compris quand les deux pièces doivent former une seule forme au point de rencontre.

Les exemples suivants sont des **compositions locales sur cinq faits échantillonnés de F**, pas un reçu natif du candidat ni une proposition d'admission. Les listes `opened/closed` ne figuraient pas dans les échantillons ; la reconstruction locale les laisse vides et n'annonce donc aucun effet de plaque comme acquis. L'obstacle de A210 est reconstruit depuis la pose explicitement retenue du pas final ; aucune couleur hypothétique n'est utilisée dans les phrases.

### A1 — L1

**Why composé F :** Up ranks first among 4 unmeasured commands so Up can measure the displacement of 2 pieces to predict the meeting.

**Why candidat isolé :** The first piece at pixel (20, 50) and the second piece at pixel (40, 50) share the same appearance. Up lacks a recorded comparison. Up ranks first in the order of Up, Down, Left, and Right. Test Up to measure the displacement of the first piece at pixel (20, 50) and the second piece at pixel (40, 50) to predict the meeting.

**Check composé F :** absent.

**Check candidat isolé :** Check whether the first piece at pixel (20, 50) moves. Check whether the second piece at pixel (40, 50) moves. Measure the displacement of the first piece at pixel (20, 50) and the second piece at pixel (40, 50). Compare the direction of the first piece at pixel (20, 50) with the direction of the second piece at pixel (40, 50).

**Observed :** inchangé ; ses alternatives restent à relire séparément dans la revue native active. Aucun succès de la composition locale n'autorise un passage en blanc.

**Preuve avant :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:bb1341069e852a7c`. Les faits complets et la clause obtenue sont dans [m0r0-candidate-examples.json](m0r0-candidate-examples.json).

### A5 — L1

**Why composé F :** 20 cells equal 20 cells and the projected route can reduce the spacing after 12 commands and the selected route projects the meeting over 15 remaining commands.

**Why candidat isolé :** The spacing of the first piece at pixel (20, 50) and the second piece at pixel (40, 50) remains unchanged. The selected route can reduce the current spacing after 12 commands. The selected route projects that the second piece at pixel (40, 45) remains in place after 2 commands. The selected route projects the meeting at pixel (30, 10) over 15 remaining commands.

**Check composé F :** absent.

**Check candidat isolé :** Check whether the first piece at pixel (20, 50) reaches pixel (20, 45). Check whether the second piece at pixel (40, 50) reaches pixel (40, 45).

**Observed :** inchangé ; ses alternatives restent à relire séparément dans la revue native active. Aucun succès de la composition locale n'autorise un passage en blanc.

**Preuve avant :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:fe53d78df592f831`. Les faits complets et la clause obtenue sont dans [m0r0-candidate-examples.json](m0r0-candidate-examples.json).

### A125 — L5

**Why composé F :** The projected meeting at row 2, column 8 requires the departure of the held piece at row 13, column 4 and the retained suffix does not use the passage before the next opening and the held piece may release the plate at row 13, column 4 to reach the projected meeting at row 2, column 8 and the selected route projects the meeting over 39 remaining commands.

**Why candidat isolé :** The release of the plate at row 13, column 4 may close the passages at row 6, column 11 and row 10, column 11. The selected route does not cross the passages at row 6, column 11 and row 10, column 11 before the next opening. The selected route projects the meeting at row 2, column 8 over 39 remaining commands.

**Check composé F :** absent.

**Check candidat isolé :** Check whether the first piece at row 13, column 4 reaches row 13, column 5. Check whether the second piece at row 9, column 12 reaches row 9, column 11. Check whether the passages at row 6, column 11 and row 10, column 11 close.

**Observed :** inchangé ; ses alternatives restent à relire séparément dans la revue native active. Aucun succès de la composition locale n'autorise un passage en blanc.

**Preuve avant :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:125:frame:e15b3a0d31c9554e`. Les faits complets et la clause obtenue sont dans [m0r0-candidate-examples.json](m0r0-candidate-examples.json).

### A164 — L6

**Why composé F :** Up ranks first among 4 unmeasured commands so Up can measure the displacement of 2 pieces to predict the meeting.

**Why candidat isolé :** The first piece at row 6, column 5 and the second piece at row 6, column 11 share the same appearance. Up lacks a recorded comparison. Up ranks first in the order of Up, Down, Left, and Right. Test Up to measure the displacement of the first piece at row 6, column 5 and the second piece at row 6, column 11 to predict the meeting.

**Check composé F :** absent.

**Check candidat isolé :** Check whether the first piece at row 6, column 5 moves. Check whether the second piece at row 6, column 11 moves. Measure the displacement of the first piece at row 6, column 5 and the second piece at row 6, column 11. Compare the direction of the first piece at row 6, column 5 with the direction of the second piece at row 6, column 11. Check whether the occupancy of the marked plate changes the matching passage.

**Observed :** inchangé ; ses alternatives restent à relire séparément dans la revue native active. Aucun succès de la composition locale n'autorise un passage en blanc.

**Preuve avant :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:164:frame:eb89d450a099d382`. Les faits complets et la clause obtenue sont dans [m0r0-candidate-examples.json](m0r0-candidate-examples.json).

### A210 — L6

**Why composé F :** The plate may hold the piece to keep the passage open while the other piece can change the spacing and the selected route projects the meeting over 1 remaining command.

**Why candidat isolé :** The movable obstacle at row 12, column 5 blocks the projected move of the second piece at row 11, column 5. The first piece at row 10, column 5 can move to row 11, column 5 with Down. The selected route projects the meeting at row 11, column 5 over 1 remaining command.

**Check composé F :** absent.

**Check candidat isolé :** Check whether the first piece at row 10, column 5 and the second piece at row 11, column 5 form a shared shape at row 11, column 5. Check whether the movable obstacle at row 12, column 5 remains at row 12, column 5.

**Observed :** inchangé ; ses alternatives restent à relire séparément dans la revue native active. Aucun succès de la composition locale n'autorise un passage en blanc.

**Preuve avant :** `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:210:frame:5713826b07e905c3`. Les faits complets et la clause obtenue sont dans [m0r0-candidate-examples.json](m0r0-candidate-examples.json).

## Validation locale et tests proposés à l'intégration commune

**9 tests réussis**, typecheck strict ciblé réussi. Les tests portent sur l'identification des pièces et l'incertitude du premier contrôle, l'espacement inchangé A5 et ses étapes ultérieures, les deux passages de A125, l'arrêt mécanique de A210 avec contrefactuel supprimant son témoin, le test de pression inconnu A164, les effets connus/inconnus, la sélection de l'obstacle et la réutilisation de sa case, l'absence d'obstacle fictif dans une preuve de case libérée, et l'absence de tout import actif du candidat dans le producteur partagé.

La sérialisation des sites est vérifiée directement par `retainNativeJson`, sans passer par `JSON.stringify` qui cacherait les propriétés `undefined`. La capture des clauses, faits et preuves passe la frontière native de raisonnement. Les journaux locaux sont conservés dans les artefacts de travail, hors du chat.

À l'intégration commune, appliquer le patch proposé seulement après rapprochement des dix jeux consommateurs et retrait explicite du test d'isolement. Ajouter un rejeu depuis L1 de ces consommateurs, dont M0R0 6 niveaux / 210 actions et les variantes de sélection/transfert hors lot. Vérifier que les commandes, résultats et préfixes restent ceux de la référence, puis relire Why, Check et chaque alternative Observed. Le candidat ne corrige pas encore les Observed génériques : mouvements exacts A1, fermeture A125, rencontre/tuile libérée/obstacle fixe A210.

## Actions à ouvrir et prochaine action

Dans Playground, exécution SIC depuis L1 : A1 (L1 étape 1, Up), A5 (L1 étape 5, Up), A125 (L5 étape 11, Left), A164 (L6 étape 1, Up), A210 (L6 étape 47, Down). La note et les couleurs du parcours actif doivent être jugées sur ce qui est réellement affiché ; ce candidat est exclu de cette note.

Prochaine action exacte : terminer la revue chronologique du M0R0 actif sur b209, en réutilisant les trois ancrages F seulement si textes/faits/preuves sont identiques, puis consigner ses lacunes communes. Relire le delta BP35 874→127, puis traiter RECR selon la séparation du producteur propre et des producteurs communs. Le rapprochement final décidera du raccord de ce candidat.
