# SIC — lot 2 : historique figé à 72311b9a

Les prochaines actions ci-dessous sont historiques. Voir [la reprise active](REPRISE.md).

## Point de reprise actif

- Branche `codex/sic-clarity-lot-2`, base main/PR318 `966661d1a2537918c5bb9be20f980efafdabd2ef`. Parent publié `613e24d6e7282022f69b0029a8352297a895907f`.
- **RE86 source 3c2eb27 : revue complète publiée, 4,1/5.** 561 actions / 1 683 champs ; 473 Why et 255 Check modifiés relus, 955 champs identiques repris. Propositions : Why 511 / Check 561 / Observed 0. 29 paires et 48 images d'animation inspectées. Les 50 Why ouverts et tous les Observed restent orange ; voir re86-delta-d693e563-3c2eb27f.md et ses huit fichiers de niveau.
- **SNAR source 613e24d6 : parcours vérifié**, run 48497681757, job 148983920405, artefact 16377702153, digest `d006461328e56b30f83d86944bc30bf405789e9ac55c073d5940a7d54db3ac58`. Typage/tests réussis, six niveaux / 163 actions, mêmes six préfixes et trace F. Le rapport est publié dans series11-613e24d6-report.json.
- La revue SNAR a toutefois trouvé une attribution temporelle incorrecte : A8/A10 citent un retour immobile au lieu du retour du déplacement antérieur. Correctif de conservation de référence en préparation, avec contre-exemple ; aucun nouveau score crédité à cette correction non rejouée. Les 163 plateaux et crops sont identiques à a738 ; 152 Why et 81 Check changent, Observed inchangés.
- **SK48 a738 : lecture en cours**, checkpoints A1–71, A72–157 et A158–226 publiés. Le producteur propre doit conserver la base courante, la chaîne de pièces déplacées, les guides récepteurs sans faux préfixe de référence et l'interchangeabilité des pièces. La suite est lue par upst ; code/tests par r11l.
- **SELE eac : 3,8/5 ; COLM eac : 3,6/5 ; SS07 a738 : 2,5/5**, dossiers complets publiés.
- L'index review-index.json est encore marqué en cours : il rassemble les sources et les liens de verdicts, sans créditer les correctifs SK48/SNAR à venir. Les quinze groupes communs renvoient désormais aux quatorze contre-épreuves détaillées SS07.
- **22 jeux / 143 niveaux / 3 888 actions distinctes** vérifiés sur leurs sources. Les 11 664 champs ne sont pas tous admis. Registre partagé, main et site inchangés.

## Prochaine action exacte

1. Recevoir les correctifs propres SK48 et SNAR avec leurs contre-épreuves. Les regrouper si prêts ensemble dans une petite série SK48+SNAR, depuis L1, sans augmenter les budgets.
2. Exiger SK48 8 niveaux / 348 actions (19/39/33/33/33/69/80/42) et SNAR 6 / 163 (16/24/23/36/35/29), traces et préfixes F. Conserver toute tentative échouée et son SHA.
3. Lire les nouveaux deltas sur les reçus et images exacts ; mettre à jour uniquement leurs notes. La revue native a738 de SK48 et les deux sources SNAR restent distinctes.
4. Finaliser review-index.json, BILAN.md et PLAYGROUND.md. Le champ Action number de Playground utilise le numéro global de la session depuis L1, après choix du Review level. Aucun contrôle navigateur n'a été réalisé.
5. Transmettre les cas communs et les champs proposés au rapprochement des cinq lots. La campagne complète et la publication du site appartiennent à cette étape commune.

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


## Rejeu prioritaire vérifié — 10 décembre 2026

- Source exacte : `5c4e65977e91c78c68fa8b3ecca7304e4fb63659`.
- Run : https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48465920834 ; job `148877796639`, conclusion `success`.
- Typecheck et contre-exemples ciblés réussis. R11L : 6 niveaux / 97 actions ; UPST : 6 / 72 ; CATR : 6 / 121. Tous leurs préfixes de niveau et traces complètes correspondent à F, dans les budgets d'origine, sans récupération.
- Les 139 raisons auparavant manquantes sont produites. Pour chaque jeu : `missingWhy=0`, `invalidChoice=0`, `untraceableEvidence=0`, `futureEvidence=0`, `foreignEvidence=0`. Cela ne vaut pas admission éditoriale : `qualified=0`, revue de 870 champs à terminer.
- Artefact `16364047274`, `sic-clarity-lot-2-5c4e65977e91c78c68fa8b3ecca7304e4fb63659-attempt-1`, digest `sha256:bccdcab0df0479c7a7d3e8d701985442755847b2329450471e954359a8be864f`. Il contient reçus, journaux compressés, textes comparés, images avant/après dans `review.html`, manifestes et tests ; conservation annoncée jusqu'au 9 janvier 2027.
- Limites déjà constatées : R11L conserve la dépendance grammaticale milieu/moyenne ; Les candidats alternatifs d'Observed perdent des retours physiques utiles. Le viewer en choisit un seul : le doublon de l'ancien review.html était une concaténation incorrecte des alternatives par le script de revue, corrigée ci-dessous. Ces champs restent orange. Les augmentations du nombre de cadres de CATR demandent une liaison narrative explicite.
- Prochaine action exacte : terminer les 97 / 72 / 121 lignes dans l'ordre, rendre un verdict séparé par champ lié au reçu et mettre à jour seulement ces périmètres. Les producteurs AR25 et CATL sont prêts en blobs ; attendre BP35, assembler les trois puis demander uniquement leur rejeu L1 sur un nouveau SHA.


## Série suivante préparée — AR25 / BP35 / CATL

Les reçus F et notes existantes ont été relus avant ces changements. Attendus F : AR25, 8 niveaux / 255 actions ; BP35, 9 / 397 ; CATL, 6 / 48. Les anciennes notes (1,8 ; 1,7 ; 1,4) restent liées à leur périmètre échantillonné sur F.

- AR25 : nommer pièce ou ligne de réflexion, position projetée et position requise ; Check du sujet mobile, des éléments fixes et de la couverture. L'autre famille utilisant ce fichier garde son ancien composeur.
- BP35 : distinguer l'ouverture haute de la sortie encore inconnue ; nommer le support et l'arrêt attendus, comparer les profondeurs seulement quand la relation numérique est vraie. Ne pas prétendre disposer d'un ancien témoin de propagation non conservé.
- CATL : conserver le prédicat, ses sous-conditions, leurs valeurs et la correspondance vrai/faux vers la couleur du label. Comparer le compteur avant/après dans Check ; rester dans la grammaire publiée.
- Prochaine action exacte : lire le run ciblé déclenché par ce changement de `replay-request.json`, source du commit de cette série. En cas d'échec, exploiter son reçu avant de relancer. Après succès, relire les 700 actions dans l'ordre et lier chaque champ à sa preuve ; aucun blanc ou score n'est déduit du rejeu.


### Correction de contrôle avant le rejeu de la série 2

- `ce67dbad2d9f54e363e9f7b60c12e9c20cfc284c`, run `48467884509` : typecheck réussi, deux assertions de rendu AR25 échouées (`line of the reflection`). Aucun des trois jeux n'a été rejoué dans ce run. Journaux conservés dans l'artefact `16365290835`.
- Le producteur AR25 construit désormais `line of reflection` et évite l'imbrication `Check whether … should cover`. Les six contre-exemples AR25 passent localement avec la grammaire publiée.
- Le nouveau changement de demande relance uniquement AR25, BP35 et CATL. Lire ce run avant toute autre relance.


## Complément prioritaire après lecture ordonnée

Les 97 actions R11L, 72 UPST et 121 CATR de `5c4e6597` ont maintenant été lues dans l'ordre par les relecteurs de chaque jeu. Les verdicts détaillés et notes restent rattachés à cette source jusqu'à publication de leurs fichiers.

- R11L : fournir une comparaison observée contenant les anciennes et nouvelles positions, marqueurs et cible, plutôt qu'un petit crop fixe où le corps mobile disparaît. Les tests emploient des images réellement enregistrées sur A1/A2 du reçu 5c et une acquisition partielle de couleurs.
- CATR : situer le contrôle entre ses échantillons, montrer les pièces et les cadres dans la preuve, citer les cadres nouvellement détectés et rappeler qu'un remplissage antérieur n'a pas avancé le compteur officiel.
- UPST : A28 Check devient une vérification d'accès possible au compartiment ; A38/A39 ne qualifient plus de plus petites des pièces de taille égale.
- Le script de revue distingue maintenant les candidats Observed exclusifs et affiche séparément la comparaison native conservée. Ce changement corrige l'artefact de revue, pas le viewer.

La demande ci-jointe rejoue les trois jeux depuis L1 sur le nouveau commit, sans changer les plafonds. Prochaine action exacte : attendre ce run ciblé, lire ses reçus puis contrôler uniquement les phrases et preuves modifiées en conservant les comparaisons des 870 champs déjà relus.

La série AR25/BP35/CATL reste liée à `874aeb063c4f63bbbe7b9abf35fe207809b4cccb`, run `48468246045`. Les lignes de résultat reçues attestent déjà AR25 (255 actions, 8 niveaux) et BP35 (397, 9), toutes traces/prefixes F identiques et zéro certificat invalide ou preuve future/intraçable. Attendre la conclusion et CATL avant de déclarer la série complète.


## Reprise après la série 2 vérifiée et les avis prioritaires

- Série AR25/BP35/CATL **réussie** : source `874aeb063c4f63bbbe7b9abf35fe207809b4cccb`, run `48468246045`, job `148885648545`, artefact `16365410739`. 23 niveaux / 700 actions ; traces et tous les préfixes identiques à F ; aucun certificat invalide ou témoin futur, étranger ou introuvable. Digest de l'artefact : `sha256:dadf4354d5b25f871bea8834a4610f5f84ddf20b56d3bef7096aaa62011f70c0`.
- Revue UPST source `5c4e6597` : 72 actions / 216 champs, note provisoire **3,0/5** ; propositions Why48, Check58, Observed14, aucune admission. Voir `upst-review.md` et `upst-actions-review.json`.
- Revue CATR source `5c4e6597` : 121 actions / 363 champs, note provisoire **2,7/5** ; les verdicts distinguent avis textuel, preuve visuelle et admission. Voir `catr-review.md` et `catr-field-review-5c4e659.json`.
- Le complément `69ece9b7f3bf0309eddf44dac12a13871a714ebb`, run `48469148801`, a passé le typecheck mais échoué **avant tout rejeu** sur le test R11L A2 : reconnaissance initiale relancée à tort après déplacement. Le test corrigé reprend le layout acquis en A1, comme la mémoire native. Les neuf tests R11L passent localement sur les sources exactes et les fixtures natives.
- Le présent changement de demande relance seulement R11L, UPST, CATR avec cette correction de test. Ne pas attribuer à69ece9b7 un succès natif qu'il n'a pas produit.

Prochaine action exacte : lire la nouvelle exécution prioritaire, revoir A28 Check et A38/A39 Why UPST, le lien entre cadres CATR et les images R11L/CATR ; publier la revue R11L 5c. Poursuivre la revue des 700 champs d'action de la série2 (2100 champs) ; ensuite intégrer la petite série CGWL/COLM/COMB/CONN. CGWL est préparé en blobs avec cinq contre-exemples, non encore rejoué.


## Complément prioritaire vérifié et notes source 5c publiées

- Source `046ec049d8e29055889336e6fa86f8b0a376edd1`, run [48470168870](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48470168870), job `148892089965` : succès. Typecheck et contre-exemples réussis ; 18 niveaux / 290 actions, traces et préfixes identiques à F, aucun certificat invalide ni témoin futur/étranger/intraçable.
- Artefact `16365213889`, digest `sha256:b9bbbd6531efbaaeda8449283f4c4f64185340f293674cc0e4ff31c514e1bd54`. Le rapport synthétique est conservé dans `priority-046ec049-report.json`. Les journaux et comparaisons visuelles restent dans l'artefact.
- R11L : revue 97 actions / 291 champs sur 5c, note **3,2/5** ; propositions Why41, Check85, Observed0. `r11l-review.md` précise les réserves milieu/moyenne et acquisition des couleurs. La note ne couvre pas encore les nouveaux crops046.
- CATL : revue 48 actions / 144 champs sur 874, note **3,8/5** ; Why24 favorables sous réserve /24 orange, Check48 favorables, Observed48 orange. Le correctif groupes contigus A33–40 est préparé, non inclus dans cette note.
- Exemple CATL A33 : l'ancien candidat dit que la séquence n'a pas de groupes séparés de même couleur ; le correctif proposé exprime directement que les symboles de chaque couleur occupent des positions consécutives. La négation garde une portée existentielle lorsqu'une seule couleur est séparée. Sept contre-exemples locaux passent ; rejeu requis après intégration.
- Prochaine action exacte : revue delta046, puis gel du complément AR25/BP35/CATL, avec source et run propres ; aucun changement du registre commun d'admission.


## Sauvegarde des préparations suivantes

Le correctif CATL des groupes contigus et les producteurs CGWL, CWSE, MEMO et SEQN sont maintenant sauvegardés dans cette branche. Ils restent **en attente de leur rejeu L1 propre**. Vingt contre-exemples locaux des quatre nouveaux producteurs passent ; cette exécution locale ne remplace pas le typecheck du checkout complet ni les traces natives.

- CGWL A167 : le dernier dépôt prépare toutes les livraisons, sans annoncer une traversée suivante inexistante ; le dépôt intermédiaire A105 identifie la prochaine pièce à prendre.
- CWSE A195 : sept récepteurs corrects sur huit, pas huit discordances ; le contre-factuel est décrit selon son résultat effectif.
- MEMO : distinguer le choix actuel de la pièce laissée non cliquée sur le plateau précédent, avec sa référence d'observation conservée. Essais rotation/taille et transfert restent distincts.
- SEQN A22 : identifier la ligne pouvant perdre son préfixe, expliquer que le plan retenu termine néanmoins toutes les lignes, vérifier les trois compteurs séparément.

Les quatre fiches précisent les preuves F relues, ce qui est construit dans les tests et ce qui doit encore être mesuré. Les notes historiques ne sont pas réattribuées à ces nouvelles sources.

Prochaine action exacte : recevoir les correctifs groupés AR25/BP35, compléter les tests ciblés dans le workflow puis figer le rejeu AR25/BP35/CATL. Ensuite CGWL/COLM/COMB/CONN ; les autres préparations sont déjà sauvées, sans campagne implicite.


## Gel du complément AR25 / BP35 / CATL après lecture intégrale

- AR25 : 255 actions et 765 champs relus sur874, neuf preuves visuelles inspectées. Note **3,0/5**, propositions Why4/Check9/Observed0 sur cette source seulement. `ar25-review.md` et `ar25-actions-874aeb06.json` conservent les verdicts. Le nouveau producteur distingue le plan retenu de toute solution, explique les sélections réellement obtenues A132→133/A225→226 et les deux cibles découvertes A209→210, et conserve des preuves couvrant axes, pièces, reflets et cibles. Les 12 tests AR25 natifs/synthétiques passent localement.
- BP35 : les 397 actions et les trois canaux ont été relus, avec douze paires de preuves. Les corrections incluent les commandes encore inconnues, alternatives situées, arrêt immédiat distinct du trajet futur, vrais témoins persistants d'inversion/propagation, et Check stationnaire après inversion quand un support empêche le mouvement. Dix-sept tests ciblés passent. Le producteur ne prétend pas que la nouvelle tuile partage l'encre de l'ancien témoin d'inversion. Le lien avec le nœud futur non conservé par la recherche reste ouvert et orange.
- CATL : correction des huit décisions de groupes contigus, avec contre-exemple où une seule couleur est séparée. Note3,8 liée874 tant que le delta n'est pas relu.
- CATR : revue différentielle046 sauvegardée, note **3,3/5** ; 41 paires Why/Check relues,80 textes repris avec empreintes,14 preuves inspectées. Propositions Why38/Check106/Observed0 sur121actions. Sept Why modifiés restent orange ; aucune admission commune.
- CGWL : préparation étendue aux dépôts séquentiels A31/A46/A64 ; l'ancien site d'attente n'est plus utilisé pour localiser un objet tenu. Les mouvements avant traversée conservent le transfert prévu de l'autre côté. Dix contre-exemples locaux passent, aucun nouveau rejeu CGWL crédité.

La demande de ce commit rejoue **uniquement AR25, BP35 et CATL**, depuis L1, un worker et budgets d'origine. Prochaine action exacte : lire la conclusion/artefact du run de ce SHA ; vérifier 23niveaux/700actions et tracesF, puis revue différentielle. Après ce résultat, lancer CGWL/COLM/COMB/CONN lorsque les deux producteurs restants sont prêts. Les tests des préparations CGWL/CWSE/MEMO/SEQN sont ajoutés au contrôle de types du checkout complet, sans crédit de réussite native pour ces jeux.


## Contrôle de types du gel corrigé et reprise ciblée

- Gel `ef17f7a67381dd6e271e963dfa2c1ed0a900016a`, run `48474417311`, job `148906342719` : **échec avant tout rejeu**, deux champs `plural` du producteur BP35 utilisaient un booléen alors que la grammaire attend `true` ou une absence. Artefact `16367023712`, digest `sha256:859601d4408f3b54c89d6b8458e683941b01a4aa282a2556385a88edba504792`.
- Le module corrigé conserve le texte singulier/pluriel, sans changer les17tests ; typecheck ciblé et tests réussis sur sa dernière version. La demande de ce commit relance seulement AR25/BP35/CATL après ce contrôle préalable échoué.
- Delta R11L 046 publié :97textes identiques,97jeux de faits équivalents après normalisation de session,97plateaux identiques ;90crops corrigés et7inchangés. Neuf paires réellement inspectées. Note **3,5/5 sur046**, seul axe preuves amélioré ; note3,2 sur5c conservée. Aucun verdict texte ni admission changé.
- COMB et CONN préparés et sauvegardés. COMB distingue26cartes visitées sur27 et l'unique carte restante, montre contrôle/échantillons, décrit Check et conserve l'incertitude du cycle. CONN fournit un Check pour les32placements, situe les pièces de la ligne et distingue blocage local/réponse adverse. Leurs nouveaux rejeux restent à faire ; notesF inchangées. Trois testsCONN + typecheck ciblé réussis, sept testsCOMB nouveaux plus couverture existante à exécuter en CI.

Prochaine action exacte : lire le run du présent commit avant relance. Après son succès, revoir seulement les deltas AR25/BP35/CATL. Recevoir COLM puis lancer CGWL/COLM/COMB/CONN ; producteurs CGWL/COMB/CONN sont déjà sauvegardés.


## Arrêts JSON reproduits — source dcbcd84b

- Source : `dcbcd84b121e55a51857781de9980ca40c570c91`, [run48475070372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475070372), artefact16368360781, empreinte `sha256:b63c8446f7408f587c6aa7fcb95867ac12d1d63ccd9170cbf660dc30d15f1bc2`.
- Le typage complet et les tests ciblés passent. CATL termine6niveaux48actions, trace et préfixes identiques à F. AR25 4niveaux91actions et BP35 4niveaux116actions : arrêt d'état retenu, pas de réussite complète attribuée.
- Cause AR25 : `explanationReturn: undefined` créé lors d'un retour orthogonal sans événement. Cause BP35 : `spreadingRef ??= undefined` à la reprise d'un niveau avant l'acquisition d'une propagation. Les champs absents sont désormais omis. Aucun choix, prédiction géométrique, budget ni règle de résolution n'est modifié.
- Contre-exemples : vrai retour public AR25 A91 et frontière `retainNativeJson` ; reprise BP35 sans témoins, avec inversion seule/propagation seule et conservation des témoins existants. Échec reproduit avant,22tests AR25+R11L et18BP35 passent après. Typecheck ciblé BP35 réussi ; celui d'AR25 interrompu137 localement, typecheck complet du nouveau run requis.
- Revue BP35 sur874 :397actions/1191comparaisons,12paires d'images, note2,9/5 ; propositions Why91,Check243,Observed0. Les corrections ultérieures ne sont pas créditées à cette note. Voir bp35-review.md et bp35-actions-review.json.gz.
- Prochaine action exacte : lire le run au SHA de ce commit pour AR25/BP35 ; s'il passe, examiner uniquement leurs deltas et les preuves modifiées. Les journaux complets restent dans les artefacts.


## Série3 préparée — CGWL/COLM/COMB/CONN

Parent publié : `127b6c07d7823b3e7a0ab589dd573d70110dbf76`. Le SHA exact à rejouer est celui du présent commit, également écrit dans chaque reçu par le lanceur. Sources et comptes F attendus : CGWL6/167, COLM6/103, COMB6/90, CONN6/66, soit24niveaux426actions. Aucun de ces nouveaux parcours n'est encore crédité.

- CGWL : libération finale distinguée d'une nouvelle traversée ; choix du passager lié aux couples appris ; référence du retour qui précède le reset ; hauteur de préparation, lieu du prochain contact et preuves physiques. Relecture des167triplets F effectuée avant le rejeu.
- COLM : groupe coloré et colonne identifiés, préparation distinguée de la réception, ordre des couleurs, pose pendant l'animation et cellules avant effacement.17tests passent, typecheck ciblé réussi. Le comparateur moyen et les directions encore mal verbalisées restent des cas orange documentés pour l'intégration commune.
- COMB : contrôle et couleur de la combinaison, position dans le cycle mesuré, réglages préservés, carte intermédiaire déjà vue distinguée de la cible. Dernier choix F :26/27cartes visitées,1reste.7tests passent.
- CONN : cellules de la ligne et couleurs des deux joueurs, menace bloquée distinguée des autres menaces, réponse adverse sans inventer son emplacement.3tests passent, typecheck ciblé0erreur. Les34actions de familles communes restent sous leur revue propre.
- Compléments préparés dans ce commit pour la série suivante : CWSE neuf contre-exemples (récepteur et délai du raccord, perte temporaire, comparaison de départs à suffixe fixé, cadrage physique) ; LOGI sept contre-exemples (configuration visée distincte du premier clic, score pondéré et coût, contrôle local séparé du terminal). Typage ciblé de ces fichiers0erreur. Pas de note nouvelle avant leur rejeu et leur lecture.

UPST 046 :72commandes,faits et cadres avant/après identiques ;213champs textuels inchangés. A28Check«reaches»→«can reach» ; A38/A39Why«smaller»→«other» puisque les tailles sont égales. Propositions cumulées Why50/72,Check59/72,Observed14/72. La note3,0/5 reste attachée à la revue complète5c. Voir upst-delta-046-review.md/json. Registre d'admission commun inchangé.


## Série2 corrigée vérifiée — 127b6c07 et dcbcd84b

AR25/BP35 : [run48475960666](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475960666), source`127b6c07d7823b3e7a0ab589dd573d70110dbf76`, artefact16368601549, empreinte`sha256:5fa1c67485fa2fc7f6dcb5d8505058b00613a37ad9794746148731f7db1f49c5`. Typecheck complet et tests passent. AR25 termine8niveaux255actions ; BP35 9niveaux397actions. Traces globales et préfixes par niveau identiques àF, zéro récupération, zéro raison manquante, zéro certificat invalide ni preuve future/étrangère/non traçable. Registre commun inchangé, aucune admission inférée de cette réussite.

CATL : delta du reçu`dcbcd84b` relu intégralement sur A33–40 avec les huit plateaux et preuves. Les40autresWhy,48Check et48Observed, faits et images sont identiques à874. Propositions cumulées : Why32/48,Check48/48,Observed0/48 ; note3,9/5 (4/4/3/3,5/5), moments29/29. Le cas A39 conserve le quantificateur existentiel : seule la couleur rouge est séparée. Voir catl-field-delta-dcbcd84b.json et catl-review.md.

Frontière commune : le relevé des106reçusF disponibles rattache field-repair àDNOI/SYME/TRIA, coupled-route àM0R0 etplusieursjeux d'autreslots, observed-actor-composition àSS07/SS06/SS08/SS09. Ces producteurs restent intacts dans ce lot. Les corrections candidates seront livrées avec leurs faits/test, explicitement non raccordées ; aucune exception par code de jeu.

Prochaine action exacte : exploiter le run48476486819 sur c410d7e4, puis transmettre ses reçusCGWL/CONN àla revue principale,COLM etCOMB àleurs revues dédiées. Relire en parallèle les deltas AR25/BP35 de127. Journaux conservés exclusivement dans les artefacts.


## Série3 vérifiée — c410d7e4

Source `c410d7e48445083be6e8b3c3903ab8e19637667c`, [run48476486819](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48476486819), artefact16368138820, empreinte `sha256:db2b74fef99bf113a16daa0f10798531e2b12518185709abf834b58ff644d969`.

| Jeu | Niveaux | Actions | Préfixes par niveau |
| --- | ---: | ---: | --- |
| CGWL | 6 | 167 | 15,16,15,18,61,42 |
| COLM | 6 | 103 | 17,17,20,23,10,16 |
| COMB | 6 | 90 | 8,7,11,15,23,26 |
| CONN | 6 | 66 | 29,5,10,4,9,9 |

Les quatre traces et tous leurs préfixes correspondent à F. Typecheck et tests passent. Zéro raison manquante, certificat invalide, référence future/étrangère/non traçable ni récupération. Les champs restent sous revue ; aucune admission automatique.

Exemple natif CONN A66, L6a9 : hérité « The drop in column 6 fills the remaining cell in a line of4pieces of the same color. » ; composé « The yellow pieces occupy row 4,column 6,row 5,column 6,androw6,column 6. The drop at row 3,column 6 can complete the line of4yellowpieces. » Le Check nomme la cellule, les quatre pièces de la ligne et le compteur officiel. Observed ne conserve que la victoire ; il perd la ligne constatée dans l'animation et doit rester orange.

Exemple natif CGWL A125, L5a61 : le dernier dépôt explique que les trois objets occupent les récepteurs après la libération de l'objet gris clair. Le Check situe le récepteur au pixel(53,29), demande le porteur vide et les trois appariements avant la fin officielle. Le détail de sécurité et son cadrage restent à relire avant de proposer le champ.

La série4 demandée couvre CWSE195,DNOI59,LOGI30,M0R0210, soit24niveaux494actions attendus. Aucun changement de budget, choix ou producteur commun. Lecture préalable DNOI des59triplets F terminée : tous les Check sont absents et les raisons perdent la cellule/source ; le paquet commun doit aussi expliciter la portée réelle des interventions réutilisables.

## Série 4 vérifiée — b2094b93

Source `b2094b937aa7d163b4b596fdf704271511840e4f`, run `48477801292`, job `148917567623`, artefact `16369423354`, SHA-256 `a292aae87e86704cdc8255d491e22c56a3752cb9b407c46fc4428a6c907d27bf`.

| Jeu | Niveaux | Actions | Coups par niveau |
| --- | ---: | ---: | --- |
| CWSE | 6 | 195 | 4, 5, 40, 31, 36, 79 |
| DNOI | 6 | 59 | 3, 6, 8, 12, 18, 12 |
| LOGI | 6 | 30 | 2, 2, 3, 9, 5, 9 |
| M0R0 | 6 | 210 | 19, 27, 57, 11, 49, 47 |

Les quatre traces complètes et tous les préfixes de niveaux correspondent à F. Zéro raison absente, choix invalide, preuve future/étrangère/introuvable et récupération. Typage complet et tests CI réussis. [Rapport source](series4-b2094b93-report.json). Aucune nouvelle admission automatique.

## Frontière commune — candidats isolés DNOI et M0R0

DNOI : sept tests, typage ciblé. Le seuil du producteur partagé porte sur deux antécédents indépendants de même couleur initiale, dont au moins un donnant la cible actuelle. Le candidat ne prétend pas que tous les antécédents confirment le même couple de couleurs. Voir `dnoi-common-candidate.md`.

M0R0 : neuf tests, typage ciblé. Le candidat distingue une collision avec un obstacle mobile d'un maintien par une plaque, notamment A210. Aucun raccord au producteur partagé ; le patch proposé reste un document. Voir `m0r0-candidate.md`.

## Revues enregistrées après la série 4

- CONN : correction native `5eeb12dabd49817bff985fd83e68c9c0cc46605a`, run `48479635078`, six niveaux et 66 actions identiques à F. A44 Why modifié ; A42 preuve élargie. Note **3,3/5** après reprise des 197 champs identiques de la revue c410. Voir [le delta](conn-delta-5eeb12da.md).
- CGWL c410 : 167 actions / 501 champs relus, 14 paires d'images ; **3,1/5**, 62/68 moments couverts. Voir [la revue](cgwl-review.md). Le nouveau correctif sépare la rive atteinte du dépôt futur et situe le carré protecteur ; douze tests et typage ciblé passent. Il attend son reçu.
- DNOI b209 : 59 actions / 177 champs relus par réutilisation exacte de F et contrôle des résultats natifs, treize paires d'images ; **1,6/5**, Check manquant sur 59/59 actions. Voir [la revue](dnoi-review.md). Tous les champs actifs restent orange ; le candidat commun isolé n'entre pas dans la note.
- AR25 : correction après 127 : deux mesures d'un même bouton ne deviennent pas deux rôles prioritaires ; un compte inchangé de cibles ne devient pas une couverture identique ; le Check conserve la question du destinataire de la sélection et le cadre inclut la pièce demandée. Quinze tests et typage ciblé passent. Voir `ar25-corrections-127b6c07.md`.
- SELE : sept tests de famille passent. Le lancement relie source, relais ordonnés et récepteur ; la rotation distingue le geste actuel des tours restant à faire. Le typage complet et le rejeu seront ceux de ce commit.

Le prochain reçu peut porter de 14 à 16 le nombre de jeux vérifiés. Ne pas l'annoncer avant sa fin ni remplacer les preuves historiques par son SHA.

BP35 : delta 874→127 terminé, 327 champs modifiés relus et 864 champs identiques réutilisés. Note **3,3/5 sur 127** ; propositions favorables Why 162, Check 262, Observed 0. Les 44 Check répétitifs sont inclus dans les 135 Check conservés orange. Voir `bp35-delta-127-review.md`. AR25 : delta 874→127 terminé sur 255 actions, note **3,8/5 sur 127**, Why 233 et Check 244 favorables, Observed 0. Les corrections préparées après 127 attendent leur propre reçu. Le registre commun n'est pas modifié.

## Reçu de série 5a — source 98fad8da

Source `98fad8daecf669d72878416491c0d373c90f23a1`, run `48480804182`, artefact `16370493982`, SHA256 `09d97d9a889c6f90d428a34ef34b38fdea4cf91524c3439344d80b491a51e5b3`. Typage complet et tests réussis. AR25 8/255, CGWL 6/167, MEMO 6/60, SELE 6/117 : 26 niveaux et 599 actions vérifiés, toutes traces complètes et préfixes conformes à F, zéro récupération et zéro défaut de preuve de l’audit structurel. Ce résultat ne vaut pas admission éditoriale. Rapport : [series5a-98-report.json](series5a-98-report.json).

## Revues complètes et corrections avant série 5b

- COMB c410 : 90 actions, 270 champs, 24 décisions visuelles inspectées (22 couples de retour disponibles). Note 3,4/5 ; propositions Why77, Check86, Observed5. [comb-review.md](comb-review.md) et détail par champ. Le correctif propre précise la provenance d’une suite de couleurs déjà connue et inclut la carte cible dans les quatre foyers de décision ; huit tests passent.
- CWSE b209 : 195 actions, 585 champs, vingt couples de preuves ; note 3,4/5, propositions Why101, Check118, Observed0. [cwse-review.md](cwse-review.md). Correction propre : ne plus exiger une position suivante pour un curseur stationnaire ; distinguer remplir tous les récepteurs de restaurer des correspondances passées ; nommer une fois le nouveau récepteur. Onze tests passent ; le typage local a été interrompu par la mémoire, contrôle complet exigé en CI.
- RE86 : neuf contre-exemples nouveaux et six tests existants passent ; typage ciblé réussi. L’arrivée cyan, l’évolution de la forme et l’arrivée jaune sont distinguées avec leurs délais réels, notamment A489. Référence F 8 niveaux/561 actions. Aucune note native avant lecture.
- RECR : neuf tests et typage ciblé réussis. Deux pièces restantes au prochain palier ne sont plus confondues avec une seule après le dernier duel. Référence F 6 niveaux/134 actions. Aucune note native avant lecture.

La prochaine action exacte est le contrôle du run portant ce commit et des quatre fichiers `native.jsonl`, suivi des revues ci-dessus. Aucun changement au registre partagé, à main ou au site.

## Contrôle CI de 34d8d42b — correction de type avant rejeu

Le run `48482189666` (job `148932237155`) a été arrêté avant les jeux par deux erreurs de type dans le nouveau composeur CWSE : l’option grammaticale `plural` accepte `true` ou l’absence, pas `false`. Les tests Node locaux avaient réussi car ils n’effectuent pas ce contrôle statique. Le producteur omet maintenant cette option pour le singulier, sans changer le texte attendu. Aucun jeu n’a été rejoué sur 34d8d42b et aucun nouveau résultat natif n’est revendiqué. Prochaine action : contrôler le nouveau run portant cette correction pour COMB/RE86/RECR/CWSE, puis les comparer aux sources déjà citées.

## Série 5c préparée après revue des preuves natives

[CGWL98](cgwl-delta-98fad8da.md) : 85 champs modifiés relus, 416 identiques réutilisés, mêmes commandes/tableaux/faits décisionnels. Note3,3/5 ; Why99, Check149, Observed0 favorables. Le carré protecteur et les partenaires immobiles sont maintenant inclus dans le foyer de comparaison de la branche guarded (A128 : le crop7×11 était insuffisant). Treize tests passent ; nouveau natif requis.

[MEMO98](memo-review.md) : 60 actions/180 champs et dix couples de preuves relus. Note3,3/5 ; Why24, Check0, Observed0 favorables. La correction propre supprime une répétition de « earlier board », précise la limite de même orientation/taille avant le nouvel essai et conserve l’image de progression même sans nouveau constat. Six tests passent. Les libellés de la bande et les conclusions Observed restent des cas d’intégration commune.

[LOGIb209](logi-review.md) : 30 actions/90 champs, trente images et preuves. Note3,6/5 ; Why7, Check30, Observed0. Le complément relie les hypothèses aux retours réellement consommés ; A21/A28 expliquent les changements de cible, A30 l’indicateur resté gris après le réglage précédent. Neuf tests passent. Nouvelle source non encore notée.

[M0R0b209](m0r0-review.md) : revue complète210 actions/630 champs, douze couples d’images. Tous les champs restent orange ; note1,6/5 sur le natif, candidat isolé exclu. Les210 Check manquent. A3 échange deux pièces identiques ; A181–184/A210 attribuent l’immobilisation à la plaque au lieu de l’obstacle ; A198 masque une ouverture utile après dix commandes. Ces cas et tests proposés vont à l’intégration commune.

Prochaine action exacte : récupérer le reçu d693, puis le run de ce commit ; comparer les trois deltas demandés avant d’actualiser leurs notes.


## Série 5b — natif vérifié, export à reconstruire

Source `d693e56307b373918d39644c2491a4cbe6c23afd`, run48482544000, job148933437044. Typage complet et tests réussis. COMB6/90, RE868/561, RECR6/134, CWSE6/195 : **26niveaux/980actions** conformes aux traces et préfixes F ; rapport natif sans erreur. L'échec arrive après `report.json`, `review-rows.json` et les journaux compressés ; il manque la galerie finale et son manifeste. Artefact16371366380, SHA2565f83de94492e63ba850b1bfab3ba5eb5ac9c24657862e070b8108e1681b9a9b0. Le succès natif n'est pas un succès de l'export. Reconstruction séparée demandée, sans nouveau jeu.

## Série 5c — résultat vérifié

Source `a988df137c8d010bb5db96f8a6dd5ba161234eb3`, run48483478029, job148936834074 : succès complet. CGWL6/167, MEMO6/60, LOGI6/30 ; 18niveaux/257actions. Traces et tous les préfixes F identiques, zéro erreur d'audit. Artefact16371950911 et manifeste disponibles. Les notes restent celles de98/b209 jusqu'à lecture du delta a988.

## Dernière série préparée

SK48 : A43 distingue la route complète de14commandes, les2commandes supplémentaires jusqu'au contact et les13commandes qui resteraient sans la commande actuelle ; gains et pertes sont séparés. Onze nouveaux tests et huit tests de continuité existants sont exigés en CI. Le producteur se limite à `sic_verify_contact_order`.

SNAR : A163 distingue la route retenue encore marquée par un ancien inconnu et la prochaine case désormais reconnue comme sortie. Les Checks distinguent déplacement, impulsion, attente, marqueur et porte ; la preuve englobe la carte et les ressources. Douze tests locaux passés (9nouveaux+3existants), contrôle complet exigé en CI.

SS07 : le candidat isolé précise A5 (Up actuel, retrait ultérieur) et A416 (sélection actuelle, déplacement futur de l'objet). A221 demeure bloqué faute de faits miroir/passage. Aucun raccord natif ; neuf tests à exécuter.

L'export du lot écrit maintenant les sections au fil de l'eau et regroupe sans perte les pixels contigus d'une ligne SVG ; il conserve les tableaux, textes et faits source. Cela évite la concaténation géante, sans modifier le rendu du produit. Le runtime local est offline ; le travail continue sur GitHub.

## Reconstruction des preuves sans rejeu

L’erreur d693 est confirmée : `RangeError: Invalid string length` dans `Array.join` lors de la concaténation finale de la galerie. Les980actions et les reçus sont intacts. Le workflow `sic-clarity-lot-2-evidence.yml` télécharge les artefacts c410/98/d693/a988, vérifie source, actions, choix exécutés, hashes des tableaux et références antérieures, puis exporte des planches PNG des pixels natifs. Il reconstruit aussi `review.html` de d693 à partir des textes déjà composés, sans appeler le moteur ni le composeur courant. Les moments utilisent `selectDecisiveMoments` et les empreintes de clauses publiées ; les retours réfutés ne sont pas réduits au seul booléen matched. Prochaine action : lire les quatre jobs d’export et leurs artefacts, puis inspecter effectivement les planches avant tout avis visuel.

## Correction du contrôle SNAR avant toute exécution de la dernière série

Run48485888455, source dcbf155e : deux états `unverified` ne font pas partie de l'union grammaticale ; le modificateur du même mot existe mais ne rend pas cet état valide. Les deux états deviennent `unconfirmed` et l'attente correspondante est ajustée. Aucun changement de grammaire ni de décision. Aucun jeu de cette tentative n'a été exécuté. La nouvelle demande porte uniquement SEQN/SK48/SNAR/SS07. Prochaine action exacte : lire son résultat puis les reçus. L'export des preuves historiques est en parallèle dans le run48486786372.

## Preuves récupérées et complément propre COLM/RECR/SELE

Le run d’export48486786372 est réussi sur ses quatre jobs : c410148947548782, série5a148947548516, d693148947548786, a988148947548834. La galerie d693 est reconstruite ; ses textes/frames restent liés à d693 et ne deviennent pas ceux du SHA de l’export. Les planches et métadonnées chronologiques sont disponibles pour lecture effective.

COLM c410 : 103actions/309champs lus. Le correctif propre distingue rangée de départ, arrivée et rangée de groupe ; garde l’ordre des couleurs avant/après ; n’annonce plus un effacement quand aucun n’est prévu ; relie le placement aux groupes suivants ; cite les égalités de commandes réellement comparées. Quinze tests préparés, CI requise.

RECR d693 : 134actions/402champs lus. Vingt-sept Why ajoutent le segment de duels déjà conservé qui relie le premier duel aux survivants finaux. A3 explique les deux cyan retirés avant le violet conservé ; A134 les trois jaunes puis bleu+orange retirés. Aucun Check/fait/choix modifié. Treize tests préparés, CI requise.

SELE98 : 117actions/351champs lus. Le Check nomme le relais nouvellement choisi au lieu d’exiger un seul changement visuel ; l’ancien repère peut s’éteindre simultanément. Le Why rattache les choix suivants à l’essai précédent capturé, borne ce qui reste inconnu pour ce relais et conserve la direction qualitative vers le prochain relais. Onze tests préparés, CI requise.

Cette demande rejoue seulement COLM/RECR/SELE depuis L1 sur son propre commit. Les notes c410/d693/98 n’incluent pas ces changements avant lecture de leurs nouveaux reçus. Prochaine action exacte : contrôler types/tests, traces/préfixes, puis tous les champs modifiés et leurs preuves.

## Compléments de revue conservés à distance

Source COLM/RECR/SELE `eac52f907d0e1985727129e0da75be1443ff4f21`, run48487463707 en attente du run48487009279. La deuxième extraction de preuves relit les verdicts sauvegardés CWSEb209/CGWL98/MEMO98 pour réutiliser exactement les champs inchangés ; elle ajoute les empreintes des recadrages natifs des deux côtés et les huit décisions RE86 demandées après lecture. Aucun jeu n'est rejoué par cet export. Le résultat sera lié à ses sources natives et à son SHA d'extraction distinct.

## Derniers quatre vérifiés ; correction de la preuve CGWL bornée

Reçu a738 :28niveaux/1106actions, trace et préfixesF exacts, types/tests/export réussis. Le cumul22/143/3888 est vérifié, sans prétendre à une campagne unique sur le dernierSHA. Source et rapport natifs sont sauvegardés dans `series6-a738-report.json`.

AR25 delta127→98 terminé :159champs modifiés relus,606identiques réutilisés, dix preuves dontA225. Note4,2/5 sur98 ; Why255,Check255,Observed0 favorables ;40/40moments mécaniques. COLMc410 :103actions/309champs,10couples+2animations ; note3,0/5,Why15,Check78,Observed0 ;22/27moments. Les corrections COLM suivantes n'entrent pas dans cette note.

CGWLa988 : seuleA128 montre correctement les partenaires ; les carrés débordant le tableau invalident le témoin, cause localisée dans le producteur propre. Les bornes de preuve sont maintenant coupées au tableau observé, sans changer le carré utilisé par le raisonnement. La trame de victoire déjà vérifiée est conservée et son crop élargi. Voir `cgwl-visible-proof-correction.md`. Deux contre-exemples ajoutés, contrôleCI et rejeuL1 requis. Prochaine action exacte : lire le runCGWL de ce commit, vérifier les huit actions citées et publier le delta.

## Série7 et8 vérifiées ; avis supplémentaires publiés

COLM/RECR/SELE : source `eac52f907d0e1985727129e0da75be1443ff4f21`, run48487463707, job148951761401, artefact16373466549, digestab481c64c16be5644ba07a6d1323d2aaf34de3372d4272389a482e523a207241.18niveaux/354actions ; traces et préfixesF identiques ; type/tests/export réussis.

CGWL : source `b1b076c9b4acbc7933f5737bfeaee02f15d1b74f`, run48488819982, job148954337067, artefact16374421721, digestc9b6b52cabf84ececadcdf585652173b9922631867e3f39a040352befe977fa0.6niveaux/167actions conformesF. Les témoinsA105/A113/A129/A147/A155 sont maintenant des comparaisons36×45,37×41 ou37×45 ; A125/A167 gardent leur trame de victoire avec un crop41×46. Inspection de ces images demandée, pas encore créditée.

[CWSEd693](cwse-delta-b209-d693.md) :115champs modifiés relus,470identiques réutilisés,195couples de preuves identiques par hash ; note3,9/5,Why177/Check141/Observed0favorables. [MEMOa988](memo-delta-98-a988.md) :36Why modifiés relus,144champs identiques réutilisés ; note3,8/5,Why60/Check0/Observed0. Les bandes non nommées et les Observed restent orange.

[SELE98](sele-review.md) :117actions/351champs,15couples et trois animations ; note3,5/5,Why42/Check87/Observed27 ;49/53moments. [RECRd693](recr-review.md) :134actions/402champs,16couples et71frames ; note3,3/5,Why86/Check121/Observed61 ;30/31moments. Ces deux notes précèdent leurs correctifs eac52f ; aucun gain ne leur est attribué par anticipation.
