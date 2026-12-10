# SIC — lot 2 : reprise vérifiable

## Point de reprise
- Branche : `codex/sic-clarity-lot-2`.
- Base imposée et vérifiée sur GitHub : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main, PR #318).
- Stade : producteurs R11L, UPST et CATR ajoutés ; contrôle ciblé configuré. Aucun rejeu de cette source encore reçu au moment de ce gel.
- SHA de code évalué : aucun nouveau rejeu à ce stade. F reste F (`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`).
- Intégration main, campagne complète et publication : différées jusqu'au rapprochement des cinq lots, conformément à la demande.

## Preuves réutilisées avant tout rejeu
Les trois reçus de `docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/{R11L,UPST,CATR}.json` et les revues F existantes ont été relus.
Les journaux F complets déjà présents ont permis la lecture des actions dans l'ordre : R11L 97, UPST 72, CATR 121, soit 290 actions et 18 niveaux.
Les 139 Why absents de F se répartissent en R11L 97, UPST 41, CATR 1.
Les producteurs exacts de main ont aussi été lus via GitHub. Les composeurs aperçus dans un ancien checkout dirty ne sont pas intégrés à main et ne doivent jamais être crédités à cette source.

| Jeu | Parcours F, coups par niveau | Note F conservée | Périmètre de cette note historique |
| --- | --- | --- | --- |
| R11L | 3,12,20,17,19,26 | 0,4/5 provisoire | A1 et A97 |
| UPST | 19,4,11,7,14,17 | 2,0/5 provisoire | A1 et A72 |
| CATR | 32,4,5,6,66,8 | 2,5/5 provisoire | 6 échantillons |

## Lacunes prioritaires repérées
- R11L L1 A2→A3 et L2 A4→A5 : sélection du marqueur maintenant, déplacement seulement ensuite. L4 A42→A43 : retour réfuté, placement exclu, nouvelle route. L4 A52 : ne pas confondre victoire précoce et alignement constaté. L5/L6 : couleurs à acquérir et contacts à préserver.
- UPST L4 A40 : la fermeture hors approche fait avancer un tour sans couper la route acquise. L5 A50 et L6 A62 : la taille 21=21 est déjà atteinte ; il reste à préparer les passages. L6 A72 : route prête, tailles égales et cinq tours justifient la rencontre ; la victoire ne prouve pas à elle seule le contact.
- CATR L2 A33 et L6 A114 : relier commandes colorées, pièces touchées et plan retenu. L2 A35 : direction réciproque mal rendue. L5 A52–54 : tous les cadres projetés remplis ne vaut pas victoire. L5 A105 : absence de raison pour la ligne essayée. L6 A121 : conserver les huit cadres et la limite de la preuve.

## Comparaison illustrative
UPST L6 A72, Why hérité : “The pieces measure 21 and 21 pixels. Connect the prepared route when the growing sprite reaches the required size. The reserve shows 5 turns left.”
Why et Check F composés : absents.
Observed composé F : “SIC completed level 6.” Il perd la réserve sur le contact physique, qui doit rester visible en orange.

## Frontière commune
Ne modifier ici ni la grammaire ni le raccord commun des observations. Consigner les demandes et tests proposés : vocabulaire midpoint/average pour R11L, relation réciproque pour CATR si nécessaire, raccords Observed spécifiques et validation du retour dans la bonne observation.
Chaque Why/Check/Observed sera jugé séparément. Aucun nouveau blanc ni aucune note nouvelle n'est acquis par la seule présence d'un certificat ou d'une réussite.

## Incident et reprise d'exécution
Le runtime local est devenu offline pendant la préparation du checkout, avant toute correction ou rejeu du lot.
Le SHA et l'arbre de main avaient été reconstruits et vérifiés exactement. Le travail utile est poursuivi via l'API GitHub ; les tests et rejeux ciblés doivent être exécutés sur Actions, avec les journaux conservés dans ses artefacts.
Ne pas considérer les corrections prévues ci-dessus comme exécutées.

## Prochaine action exacte
1. Ajouter les producteurs spécifiques et leurs tests, sans changer commandes, recherche ou arbitrage.
2. Figer le commit des trois jeux ; lancer depuis L1, un worker, budgets d'origine, avec `scripts/check-sic-choice-rationale.mjs`.
3. Comparer traces et préfixes des niveaux aux reçus F ; relire les trois champs composés dans l'ordre et enregistrer les verdicts par champ avec preuves.
4. Après cette série : AR25, BP35, CATL ; puis CGWL, COLM, COMB, CONN ; CWSE, DNOI, LOGI, M0R0 ; MEMO, RE86, RECR, SELE ; SEQN, SK48, SNAR, SS07.
5. Mettre à jour ce fichier après chaque série avec SHA, résultat mesuré, exemples avant/après et prochaine action.

## Gel de la série prioritaire
Les producteurs et tests spécifiques sont sauvegardés avec un workflow ciblé sur la seule branche du lot. Le SHA exécuté sera conservé par Actions dans source.sha, report.json et chaque reçu natif. Les registres et les notes restent inchangés.
La revue source a corrigé avant gel une erreur du nouveau Check UPST : après taille acquise, contrôler les passages restants et comparer la taille, sans demander une croissance supplémentaire. La contre-épreuve augmente la taille de référence et exige alors à nouveau la croissance.
Les 19 reçus et revues échantillonnées restants sont inventoriés dans remaining-series.json (3 598 actions historiques, aucune nouvelle campagne implicite).
Prochaine action immédiate : lire le résultat Actions de ce gel, corriger toute erreur de type/test/rejeu, puis relire les 290 actions candidates et leurs preuves. Les textes restent orange sans admission éditoriale indépendante.

## Exécution ciblée en cours
- Source de rejeu : `5c4e65977e91c78c68fa8b3ecca7304e4fb63659`.
- Run : [48465920834](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48465920834).
- Première tentative `48465820793` sur `d10e4bbf` : workflow refusé avant création d'un job. Le chemin de sortie utilisant le contexte runner au niveau job a été remplacé par un chemin temporaire propre au job ; le nouveau workflow est bien démarré.
- Dernier état observé : préparation réussie, contrôles de types/contre-exemples en cours. Aucun résultat natif encore crédité.
- Si interruption : lire ce run et ses artefacts avant de relancer. Les sources des jeux n'ont pas changé entre d10e4bbf et 5c4e6597 ; la preuve reste attachée au SHA réellement exécuté.
