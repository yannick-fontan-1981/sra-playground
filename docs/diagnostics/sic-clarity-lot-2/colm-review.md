# Lot 2 — COLM : producteur propre et reprise

## Source, reçus relus, état

Branche `codex/sic-clarity-lot-2`, départ main PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef`. Source du producteur avant correction : blob `b5d2d962ddbdc34ee384be2f8f24b89465c9779c`, identique sur la branche au fichier issu de main. Les notes et reçus F ont été relus avant tout nouveau rejeu.

Le reçu F, source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, atteste **103 actions, six niveaux**, répartis **17,17,20,23,10,16**, sans récupération. Le parcours emploie `sic_queued_placement` sur **94 actions**, `sic_verify_coupled_route` sur six, `sic_test_prepared_effects` sur trois. Les ancres éditoriales F sont A1/A42/A103 ; la note F **1,6/5** et son périmètre historique de trois actions restent inchangés.

Cette livraison corrige les producteurs de la file de groupes, avec neuf nouveaux tests et huit tests existants de planification/transfert. **17/17 tests passent localement.** Le premier contrôle TypeScript ciblé a passé ; le contrôle final est lancé avec les options exactes du projet. Le résultat natif complet de cette correction doit encore être obtenu dans la série CGWL/COLM/COMB/CONN. Aucune nouvelle note de campagne ni admission blanche n’est déclarée avant la revue de ses reçus.

## Premier lien perdu et correction

À A1, l’hérité disait que Up est le premier contrôle à essayer sur **le groupe en colonne 4** pour découvrir déplacement, réordonnement ou pose. Le candidat F disait :

> The placement needs the measured control so the observed order ranks the unmeasured control first among 5 untested controls.

Il perdait le groupe et sa colonne ; Check était absent. Le nouveau producteur, appliqué à la **même image publique initiale**, compose :

> Up ranks first among 5 unmeasured controls. Measure the effect of Up on the group of 3 cells at row 1, column 4 to prepare the placement.

Check devient :

> Compare the column at row 1, column 4, the order of the group of 3 cells at row 1, column 4, and the settled cells after Up.

L’image de fixture native a le SHA256 `9d4a4267497767523469da17ab2b360ec596e6586b14f76669f21a35ebc12ef6`, qui correspond à l’ancrage F `...revision:1:frame:9d4a426749776752`. Le [relevé de cet exemple](colm-initial-example.json) conserve les faits : entrée ACTION1, cinq contrôles éligibles, groupe de couleurs `[8,11,8]`, lignes `[0,1,2]`, colonne native3. Aucun placement final n’est prétendu choisi au stade de cette mesure. Cela reste un test de producteur sur image native, pas un nouveau parcours complet de COLM.

## Faits et choix effectivement utilisés

`choice-queued-group-rationale.ts` reçoit les mêmes rangs, offres, commandes et groupes qui ont déterminé le geste dans `queued-placement.ts`. Le choix et la recherche ne changent pas. La branche `sic_place_after_observed_queue_controls` conserve son producteur existant ; le nouveau producteur est réservé à `sic_queued_placement`.

Chaque phrase distingue :

- **Mesure** : commande essayée, groupe localisé, nombre de contrôles encore éligibles ou de réordonnements compatibles. Check demande une comparaison de colonne, ordre et cellules déjà posées, sans inventer un effet unique.
- **Translation préparatoire** : colonne de départ, colonne atteinte par ce pas et colonne du placement choisi. Check vérifie seulement ce pas, l’ordre conservé et les cellules déjà posées ; il n’annonce ni pose ni effacement prématurés.
- **Réordonnement préparatoire** : la raison relie le changement à la colonne du plan. Check nomme la couleur attendue dans chaque cellule du groupe, donc une permutation incorrecte avec les mêmes couleurs n’est pas acceptée par la seule phrase.
- **Réception** : le groupe est prêt, la commande le conduit à sa pose. Check localise l’arrivée projetée **pendant l’animation**, puis les couleurs des cellules **avant l’effacement**. Les effacements immédiats sont exacts lorsqu’ils sont unanimes, bornés lorsqu’il reste plusieurs prévisions, ou laissés à observer lorsque seul un horizon de groupes a été prévu.

L’arrivée est calculée par `queuedFieldPlacement` à partir du champ déjà observé, de la colonne et de l’ordre du groupe au pas courant. Elle n’est pas déduite de l’image gagnante future. Les destinations des groupes préparés sont calculées depuis les étapes du préfixe effectivement engagées. Le nouveau producteur garde les commandes futures séparées du Check de la commande présente.

Les comparaisons de plans conservent leur unité réelle : nombre minimal de cellules retirées dans les prévisions, nombre de règles compatibles donnant un effacement immédiat, ou nombre de commandes si les prévisions sont ex æquo. L’alternative est nommée par sa première commande réelle. Les étapes suivantes disent qu’elles poursuivent le placement déjà choisi plutôt que prétendre une nouvelle comparaison à chaque geste.

## Limites à garder orange

Le second rang de `chooseQueuedField` est une **moyenne arithmétique sur les futurs testés** lorsque les règles sont mesurées ; dans `seekQueueHorizon`, c’est une **somme** des prévisions retenues. La grammaire partagée ne nomme pas encore correctement la moyenne. Le producteur garde `grammarDependency=['average_of_forecasts']` dans ce cas, ne la rebaptise pas somme et n’expose pas un décimal sans unité. Le Why reste à rapprocher avec le chantier commun.

La règle de ligne mesurée comporte aussi longueur minimale et directions, dont diagonales. Quand elle était présente dans le motif hérité, ses valeurs restent dans `display.clearingRule` et la dépendance `matching_line_rule_directions` est signalée ; la phrase ne doit pas passer en blanc en perdant cette information. Le test proposé pour l’intégration commune oppose deux règles ayant le même seuil, mais des directions différentes, et exige que la phrase les distingue.

Observed reste un travail commun : A1 doit dire que le groupe a changé d’ordre dans sa colonne, que les cellules posées sont fixes et que deux permutations restent compatibles. A103 doit préserver la séquence **trois cellules posées en colonne4, puis huit cellules occupées effacées**, en plus du résultat officiel. Le nouveau Check ne suffit pas à qualifier l’Observed générique.

## Cas commun A42 : ne pas masquer le mouvement inattendu

A42 ne dépend pas du producteur de file corrigé ici. `sic_test_prepared_effects` approche une position pour un essai d’accès ; le contrôle attendait le mouvement de la pièce contrôlée et le maintien de l’autre pièce. Le retour F montre que **les deux pièces ont bougé à gauche**. Le candidat générique dit seulement qu’un motif a bougé et que la prédiction est contredite ; Check est absent.

Le comparateur retenu a un rang103,09310940439148 contre101,09310940439148, avec confiance4/calibrationHits2 contre confiance2/calibrationHits0. Ce sont des faits retenus, mais la différence décisive est la qualité du témoin d’accès, pas les décimales elles-mêmes. La proposition commune est de nommer ce témoin, localiser séparément les deux pièces et faire apparaître la réfutation de la stationnarité avant la décision suivante. Test : garder l’arrivée de la pièce contrôlée correcte, déplacer la pièce censée rester fixe, vérifier que Check/Observed distinguent les deux faits puis que le Why suivant cite la révision. Aucun producteur partagé n’a été modifié dans ce lot.

## Validation et prochaine action exacte

Les tests couvrent l’essai initial sur image native, l’ambiguïté de permutation, translation vs colonne finale, chaque couleur de la permutation, pose avant effacement, comparaison des minimums, départ alternatif, coût en commandes, absence de fausse moyenne et refus d’une preuve future. Les tests existants de transfert rejouent variantes de palette, géométrie et commandes, ainsi que la fermeture d’un suffixe après contradiction. Les logs restent dans les artefacts de travail.

Après commit du paquet, **rejouer CGWL/COLM/COMB/CONN depuis L1** avec les budgets de référence. Pour COLM, exiger103actions/sixniveaux et les préfixes F ; puis relire les103actions dans l’ordre, Why/Check/Observed séparément, en gardant les lacunes communes orange. Dans Playground ouvrir **COLM L1 A1/A2/A6/A10 ; L3 A38–43 ; L6 A88/A90/A103**. Le dernier groupe doit se lire comme préparation, pose et effacement, et A42 comme une contradiction physique identifiable. Mettre à jour la note uniquement après cette revue du nouveau reçu.
