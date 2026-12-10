# RECR — préparation du producteur propre et reprise de série 5

## Source et reçu relus avant modification

Base de préparation : `5eeb12dabd49817bff985fd83e68c9c0cc46605a`, branche `codex/sic-clarity-lot-2`. Le producteur `ordered-replenishment.ts` lu sur cette source porte le blob `8b6c85fb63a05c171262bdfcd23183babebe643f`.

Le reçu F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4` couvre **6 niveaux / 134 actions**, soit 3, 29, 31, 11, 15 et 45 actions par niveau. Trace `4be4de76c6c24bedf078832d5615149b4a0558ee6783abaa817c8b349eaf6b04`. L’usage est exactement 38 actions `sic_ordered_replenishment`, 86 actions `sic_public_input_exploration` et 10 actions `sic_test_prepared_effects`.

Notes relues : section RECR de `candidate-f-sampled-quality-review.md`, entrée RECR de `candidate-f-sampled-editorial-notes-1.json`, corpus et textes hérités F. Les ancrages historiques notés étaient A1, A56 et A134. Les faits de A2 sont aussi lus pour la préparation du recrutement. Cette préparation ne constitue pas encore la revue chronologique des 134 actions.

Archive F : `choice-rationale-lot-18-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `72a14b5df901b1b53108f6ed062c7604b2391d99af17d7ed44783419c8f9b3ca`. Index RECR `798e55c1d443c9e7b2394a09e810acae041f572e1719dda434bd5a18d6d71743`. Empreinte des cinq échantillons F `9fd1ab695dfd945b54c44972c9757bc46dc3cd7979f35479ff7ee5baa38229b0`.

## Premier lien qui devait être deviné

**A1, L1 étape 1, Space.** Le Why composé F annonçait un seul survivant « after the final encounter », sans dire que le geste immédiat conserve deux cyan et ouvre une phase de recrutement. Le lecteur devait résoudre lui-même la différence entre le prochain état et la fin du parcours. Le Check composé était absent.

L’hérité disait : « The queues have 2 pieces on the controlled side and 1 piece opposite. The conditional route keeps 2 pieces for the next stage. When cyan faces red at the front, the model expects the cyan piece to survive. » Son Check nommait `cyan → cyan` et une allocation de 1.

Le nouveau Why sépare les deux horizons : « The conditional model projects 2 remaining pieces for the next stage. The complete plan projects 1 remaining piece after the final encounter. » Le duel indique les pièces colorées et le résultat **de cette comparaison**, sous le modèle conditionnel. Le Check commence au front marqué, donne la séquence contrôlée et l’allocation attendue.

Preuve F préalable : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:9c659d0462f191ba`. Les valeurs viennent de `forecast.queue=[2,2]`, `forecast.quota=1`, `survivors=1` et du premier duel `ally:0 / enemy:0 / LEFT`. SHA-256 du choix F `4e07801336b657ec9c08c0b7a4e84f7d0450c73a7356ed87322d6c29ab83ef94`.

## Correction limitée au producteur propre

`choice-replenishment-clarity.ts` emploie exclusivement la grammaire existante. Il capture, au moment du choix, la correspondance couleur/type mesurée, les pièces et salles visibles, la légende consommée, le prochain engagement du **plan déjà choisi** et les types des survivants finaux calculés par le producteur. Il conserve les faits de classement existants.

La fabrique sert aussi `sic_prepare_ordered_encounters`. Le raccord choisit le nouveau composeur uniquement quand `family === orderedReplenishmentId`; les autres familles continuent d’appeler `replenishmentChoiceRationale`. Aucun code de jeu ne dirige ce choix. L’exploration, la préparation, la grammaire, le rendu et le registre d’admission restent intacts.

La sélection de route, l’ordre de recherche, le coût, les égalités, le verdict natif et l’état de stratégie ne changent pas. Le nouvel adaptateur lit la scène et le plan ; il ne recherche aucune continuation. Les nouveaux champs optionnels de faits sont explicitement `null` ou absents après la sérialisation usuelle de `choiceRationale`.

Le Why de recrutement nomme les options et leur coût complet, les survivants finaux, la borne de la recherche et le duel où le nouveau membre intervient. Les comparaisons strictes utilisent des gardes strictes : aucune phrase « less than » ou « exceeds » n’est produite pour une égalité ou un ordre contraire. Les plans à égalité nomment leur commande commune et les couleurs du choix suivant lorsque leurs continuations divergent.

Le premier engagement est délimité par la première remise à zéro de `duel_cursor`. Un duel d’un engagement plus lointain ne peut pas être attribué au prochain. Les Checks distinguent la file immédiatement rendue, son ordre depuis le front, l’allocation restante et la file adverse suivante. Le Check final exige la file adverse vide et les types exacts des survivants lorsque le producteur les a réellement établis.

## Exemples supplémentaires et champs indépendants

**A2, L1 étape 2, Click x35 y54.** F disait seulement que le violet préserve le parcours, puis « 1 viable reinforcement within 31 available commands ». Les faits retiennent pourtant un parcours de 2 commandes, un survivant final et le duel où `ally:2` fait face à `enemy:0`. Le nouveau Why rattache ces valeurs au violet sélectionné. Le Check conserve la séquence `[2,2,0]`, l’ajout après la file précédente et la séquence adverse `[1,1]` de la salle suivante.

Preuve F : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:2:frame:ab64dbea5804edba`, SHA du choix `a80c07e29ac4b84911c3a4633352016256134eb5df62505cb0745a9430f770ca`. L’encre du bouton sélectionné, 15, était déjà retenue. Les nouvelles correspondances des autres couleurs seront vérifiées sur le reçu natif modifié ; elles ne sont pas reconstruites depuis le texte hérité.

**A134, L6 étape 45, Space.** L’hérité annonçait le dernier engagement, le duel bleu/jaune puis la file finale `purple → cyan`. F conservait seulement les tailles et deux survivants, sans Check. Le nouveau Check utilise les types `[0,2]` calculés par le retrait de `ally:0` dans la trace finale. Le Why qualifie le survivant bleu comme résultat de **cette comparaison au front** ; il ne confond pas cette pièce avec les survivants de tout l’engagement.

Preuve F : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:134:frame:a3efdef1b0825325`, SHA du choix `8ddda2a02dbe7e5e9b732d358eaee6aa468ca276a215a2723fb82bd3d88c9a91`.

**Observed reste à rapprocher.** A1 : « 269 pixels changed. The return supported the prediction after Space. » perd encore l’ordre cyan/cyan et l’allocation 1 du retour hérité. A134 : « SIC completed level 6. » perd la file adverse vide et `purple → cyan` visibles dans l’animation gagnante. Le producteur hérité mesure déjà ces retours ; leur admission en anglais composé exige leur raccord au mécanisme commun d’Observed. Aucun de ces résultats n’est déclaré blanc dans cette préparation.

**A56, L3 étape 24, Click x25 y44** appartient à l’exploration commune. Son comparatif 68 contre 62 pixels et son résultat sans réponse visible restent intacts et seront relus avec le nouveau parcours entier.

## Validation réalisée et limites

**9 tests ciblés réussis**, ainsi que le typecheck strict ciblé des deux fichiers. Les tests couvrent A1/A2/A134, les comparaisons de coût et de survivants, l’égalité des deux types, les suites à égalité, une allocation zéro, la borne temporelle des duels, les valeurs JSON explicites, l’absence de mutation et le raccord limité à la bonne famille.

Le fichier `tests/fixtures/sic-replenishment-clarity-f.json` contient trois jeux de faits F natifs. Les tests ajoutent une scène, des emplacements et une palette **synthétiques explicitement marqués** parce que les échantillons F ne retiennent pas ces nouvelles métadonnées. Les phrases de test ne sont donc pas des preuves de coordonnées natives. Le rejeu de L1 doit vérifier les coordonnées et couleurs issues de la vraie scène, les textes exacts, la sérialisation et tous les préfixes.

Aucune image de RECR n’a encore été inspectée pour cette correction. Aucun nouveau niveau n’est crédité. Aucun champ n’est admis au registre. La note F **2,4/5 provisoire sur les trois ancrages historiques** reste inchangée ; une nouvelle note attend la revue native de son périmètre exact.

## Cas et tests pour l’intégration commune

- Rendu d’une séquence ordonnée : conserver les répétitions de couleurs et le sens depuis le front. Tester deux séquences qui ont les mêmes comptes mais des ordres opposés ; une liste de couleurs sans ordre ne suffit pas.
- Résultat d’engagement : fournir les pièces réellement mesurées, l’allocation et la salle rendue ; distinguer confirmation du prochain état et réussite du niveau entier. Une observation qui conserve le compte mais inverse deux couleurs doit rester contradictoire.
- Résultat final : extraire l’ordre dans la bonne image de l’animation gagnante, joindre sa preuve et le progrès officiel. Ne jamais tirer le résultat depuis la projection du choix.
- Préparation partagée : conserver les transitions adverses et les tests sans réponse de l’exploration, notamment A56, A72, A75, A86, A93 et A118. Aucun de ces chemins n’est corrigé ici.

## Reprise et actions Playground

Prochaine action exacte : intégrer ces fichiers sur la branche du lot, lancer la seule série 5 depuis L1, puis comparer RECR à F (6 niveaux, 134 actions, trace et préfixes). Lire ensuite les 134 actions dans l’ordre, avec verdict Why / Check / chaque alternative Observed séparés, puis inspecter les images décisives.

À ouvrir dans Playground, mode SIC :

| Action globale | Niveau / étape | Commande | Vérification |
|---|---|---|---|
| A1 | L1 / 1 | Space | Deux pièces immédiates, une pièce à la fin, allocation 1 |
| A2 | L1 / 2 | Click x35 y54 | Rôle du violet dans le prochain engagement et ajout en queue |
| A56 | L3 / 24 | Click x25 y44 | Exploration commune inchangée, absence de réponse |
| A134 | L6 / 45 | Space | Bleu au premier duel, puis violet/cyan au résultat final |
