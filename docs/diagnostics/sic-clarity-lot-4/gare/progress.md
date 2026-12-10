# GARE — série prioritaire du lot 4

## Identité et portée
Base lue : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main, PR #318).
La preuve native réutilisée reste F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`.
Source candidate sauvegardée : `318ba8da720b2afec7bdef2ad486280f2f27fc71`.
Aucun verdict GARE n'est réattribué à la nouvelle source avant son rejeu.
La note **0,9/5** reste la note F sur **A1 et A56 seulement**. Pas de nouvelle admission blanche.

## Reçu existant relu
`../../sic-choice-rationale-109/candidate-f-native-receipts/GARE.json` :
six niveaux terminés depuis L1, **56 actions**, aucun reset/undo.
Par niveau : **7, 9, 2, 16, 16, 6**.
Empreinte finale : `ed547a8b2551602137ca68a2415a851f6c5866d8a0c26626e94729d71ab00d7d`.
Les 56 Why et 56 Check composés sont absents ; les 168 champs affichés sont orange.
Les notes F ne relisent que **GARE L1 A1** et **GARE L6 A56**.
Le reçu donne **16 actions** de `sic_framed_reception` (L1–L2) puis **40 actions** de `sic_follow_visible_rail_transfers` (L3–L6).

## Correction spécifique proposée
`src/sic/observed-rail-transfers.ts` appelle le nouveau producteur
`src/sic/choice-rail-transfer-rationale.ts` au moment du choix, après la sélection existante.
Le certificat conserve la grille mesurée, le train avant/après, le rail cliqué,
le classement exact, l'effet projeté et la continuation retenue. Le choix, son
comparateur et les commandes restent inchangés.

La préparation nomme le train à déplacer maintenant, le déplacement suivant et
le transfert terminal qui justifie cet ordre. La continuation cite le retour
qui a réellement confirmé l'étape précédente. Sa référence est stockée dans
`continuationEvidence`, métadonnée sans influence sur le choix. Elle n'est écrite
qu'après `matches(board, proposal.projection)` dans `record()`, et elle est
annulée dès qu'une autre famille agit ou qu'un nouveau retour est enregistré.
Elle ne prend jamais par défaut la référence de l'observation courante. Un ancien
snapshot sans cette preuve ne dit pas que l'étape a été confirmée. Le Check est un champ séparé :
déplacement attendu, charge conservée à bord ou charge reçue à l'emplacement prévu.
Les positions d'un transfert sont explicitement **projetées** ; elles ne sont
pas présentées comme des positions déjà visibles avant le clic.

Le panneau conserve l'hérité et ajoute les repères **Train before the click**
et **Rail clicked**. Les retours enregistrent `sic.rail-transfer-return.v1`,
avec l'état mesuré séparé de la projection. Une victoire sans image de l'effet
garde `observed: null` et `confirmed: false`.

## Exemple avant / cible à vérifier
Au dernier geste F, **GARE L6 A56**, clic public **(14,33)** :
le composé Why et Check étaient absents ; Observed disait seulement
`SIC completed level 6.`
L'hérité gardait le déplacement de trois cases et un transfert vers la case compatible.
La correction vise à retrouver le train actuel, le déplacement et le transfert
par leurs positions mesurées et projetées. Le texte exact après correction doit
être extrait du nouveau reçu : aucune phrase inventée ici n'est déclarée relue.
Le test synthétique de préparation exige déjà que le texte cite le train actuel,
le prochain déplacement et le transfert projeté au pixel **(23,18)** vers
la case compatible au pixel **(23,23)**.

## Intégration commune demandée
1. **Lexique** : `train`, `rail`, `arm` n'existent pas dans
   `reasoning-english.ts`. Le producteur emploie `carrier`, `cell` et
   `projected transfer` ; cette limite peut être moins naturelle que l'hérité.
   Garder orange tant que l'identification de l'objet n'est pas meilleure.
   Test proposé : singulier/pluriel et accord de ces trois noms, puis comparaison
   de GARE L3 A17/A18 et L6 A51–A56 sur les mêmes images.
2. **Observed** : brancher un adaptateur du retour
   `sic.rail-transfer-return.v1` dans `resolution-reasoning.ts`.
   Le producteur enregistre les faits mais ne modifie pas ce rendu partagé.
   Test proposé : retour conforme, retour contradictoire, victoire avec image
   vérifiée, victoire sans image. Ne jamais traiter la projection comme observée.
3. **L1–L2** : `sic_framed_reception` est commun. A1 requiert le motif des
   bandes, le support réellement déplacé de cinq pixels et le point de clic
   relatif acquis. Les 16 décisions ne sont pas couvertes par le producteur
   ferroviaire spécifique.
4. **Admission** : compiler les jugements Why/Check/Observed champ par champ
   après lecture chronologique ; aucune règle commune n'est élargie ici.

## Tests et prochaine action
Tests proposés :
`tests/sic-choice-rail-transfer-rationale.test.ts` et
`tests/sic-observed-rail-transfers.test.ts`.
Ils couvrent le motif causal d'une préparation, les six priorités réelles du
comparateur, les deux attentes de charge, le lien avec l'action précédente,
le refus d'une preuve future et la copie du certificat avant mutation des faits.
Le témoin natif reçoit un plateau concordant, puis une observation distincte du
même plateau : la continuation doit citer le premier retour, pas l'observation
plus récente. Il vérifie aussi l'effacement de cette preuve après l'action d'une
autre famille et l'absence de confirmation sur un retour non conforme.

**Statut à la création : non exécutés** (environnement local hors ligne).
Prochaine action exacte : sur le SHA contenant ces fichiers, lancer ces tests et
le typecheck via GitHub Actions, rejouer **GARE depuis L1 avec un seul worker**,
comparer les six préfixes et les commandes au reçu F, extraire les 56 actions,
puis relire L3 A17/A18, L4 A19–A24 et L6 A51–A56 dans l'ordre avec leurs images.
Conserver la note historique jusqu'à la fin de cette lecture.
