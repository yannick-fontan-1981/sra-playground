# SIC — lot 5 — point de reprise

## État courant au 10 décembre 2026

Branche `codex/sic-clarity-lot-5`, issue de main/PR318 `966661d1a2537918c5bb9be20f980efafdabd2ef`. Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run 48395000648. Intégration main, campagne complète et publication du site différées au rapprochement des cinq lots.

| Série | Source et résultat vérifié | Relecture / prochaine action |
|---|---|---|
| MOTO, VALV, GLOB | MOTO/VALV **b60b274e7b1fc3c1fc09e63a52a676ab9ffd6e36**, run48471166084 ; GLOB confirmé **7f8293b2ffd15077414e98a827f1f7c50bc97ba4**, run48476838310.18 niveaux/193 actions exactsF au total. |579 champs prioritaires relus ; MOTO3,9/5, VALV3,0/5, GLOB3,2/5. La portée des6 Check GLOB est corrigée ; revoir ce delta7f.|
| CASC, DICO, GMAP | **7f8293b2ffd15077414e98a827f1f7c50bc97ba4**, run48476838310 ; CASC6/95 et GMAP6/69 exactsF. Avec GLOB :35 tests+typage réussis. |CASC/GMAP : revues intégrales899 conservées, delta7f en relecture. Notes8992,9/5 chacune. DICO dossier commun.|
| GRAV, KATA, LS20 | **efef857a2c3e5262a097c8e59e67a1f1099460f9**, run48474888179 ;12 niveaux/224 actions exactsF,16 tests+typage. |Tous les retours propres sont présents : GRAV17 immédiats+15 différés, KATA52+92. Relecture complète, corrections finales de contact/préparation/rotation/proof dans le présent gel ; nouveau rejeu GRAV,KATA,ONDE. LS20 dossier commun.|
| ONDE, REWI, RSWP | **02450a0b3317f906996c48ea1f7df912b9d814ac**, run48474123801 ; ONDE6/44 exactF,15 tests+typage. |44 actions relues. **599f4c6785c1e1cefb8dbe58b7fac452e008109e**, run48478941113 :ONDE6/44 exactF,21 retours propres disponibles. Le layout et les jauges vides sont corrigés ;21 records natifs testés,7 tests. REWI/RSWP dossiers communs.|
| SS06, SS08, SS09 |12 pairesF et4 contrats de tests conservés. |Intégration commune avecSS07 ; aucune modification active ni hausse de note.|
| TEQU, TR87, TRCP | **5816893f05203f89f96ed6cbf6d56ae3f9e5a780**, run48475743095 ;18 niveaux/545 actions exactsF ; typage/tests réussis. |TEQU106,TR87199,TRCP240 en relecture ;102/187/186 retours propres disponibles, dont95 différésTR87. Corrections de suivi propres TEQU en préparation ; notes non relevées avant relecture.|
| TRIA, VC33, VOIS |**9b66471fdae9020a0db9c597f8833c41bc6ca8e6**, run48479033426 :19 niveaux/507 actions exactsF ;23 tests+typage. |Relecture intégrale native en cours ; notesF non augmentées avant verdict.|

**Prochaine action exacte :** vérifier le run48480323188, source33769703f14a066685ea052e31763f8829fb5f9b (KATA/CASC/GMAP :18 niveaux/308 actions attendus), puis le nouveau gel TEQU/TR87/TRCP depuisL1 (18 niveaux/545 actions attendus). TEQU conserve l'alignement horizontal et laisse ouverte la couleur déposée ; TR87 explique les tests d'un symbole déjà correct et la dérivation réelle de sa cible ; TRCP lie le clic au circuit suivant et cadre les sorties remplies. Les corrections sont testées sur les reçus581 avant rejeu, sans crédit anticipé.

Les journaux complets restent dans les artefacts. Pour libérer l'espace local, seules les copies extraites audit-events ont été retirées ; ZIP originaux, audits d'action et reçus sont conservés.

## Prioritaires — derniers résultats et limites

Le rejeu b60 conserve MOTO57 actions `[6,7,9,11,11,13]`, VALV57 `[10,8,8,3,13,15]`, GLOB79 `[4,2,4,2,19,48]`. Les commandes, les retours publics, tous les préfixes de niveau et les budgets correspondent à F. Aucun choix invalide, preuve future, étrangère ou non traçable dans ces reçus. Les Why structurés manquants passent de116 sur F à2 : GLOB A74/A75, producteur commun. Ce compteur ne vaut pas admission.

| Jeu / source b60 | Why / Check acceptables | Observed courant / proposé | Note du composé courant |
|---|---|---|---|
| MOTO |57/57 ;57/57|0/57 ;57/57 proposés pour le raccord commun|3,9/5|
| VALV |43/57 ;41/57|0/57 ;36/57 proposés,21 réserves subsistent|3,0/5|
| GLOB |Verdicts237 champs dans glob-b60b274e-field-review.json|Retours propres séparés ;lacunes communes conservées|3,2/5|

Les notes concernent les textes effectivement composés, avec la portée et les axes dans les revues. Aucun Observed propre au lot n’est encore raccordé au renderer commun ; aucun blanc n’est accordé automatiquement. Les textes hérités gardent leur rôle tant qu’une perte utile ou une question importante subsiste.

### Exemples corrigés, liés aux preuves

- **MOTO** : «Move it» devient la pièce sélectionnée et sa couleur. Pour de grandes dispositions, «the other pieces of the planned layout» évite une liste répétée tout en conservant chaque position dans les faits. Le test exige la préservation mesurée des autres plots ; le véhicule n’appartient pas à ce groupe.
- **VALV A2–4** : les variations sont reliées à la première direction mesurée puis aux apparences de référence retrouvées. Le lecteur voit pourquoi SIC tente l’inversion, puis le contrôle aligné.
- **VALV A26/A42/A57** : une comparaison début/fin voyait le stockage vide deux fois et parlait à tort de la source. Les frames6→7,6→7 et7→8 montrent le stockage0→9 pixels vides et les récepteurs81→63. Phrase et image utilisent cette même paire. Sans stockage plein suivi d’un gain récepteur, aucun transfert stockage→récepteurs n’est affirmé.
- **GLOB placements** : «instructions unchanged» devient «instruction shapes unchanged», car le surlignage change. Les deux phrases séparant les formes des instructions et les autres nœuds sont vérifiées sur7f ; six Check et six candidats Observed passent séparément.

Les fichiers `moto-b60b274e-*`, `valv-b60-review.*` et `glob-b60b274e-*` conservent les textes exacts, verdicts séparés, offsets, empreintes et nouvelles ancres. Les revues aaba/b458 restent distinctes ; aucun résultat ultérieur ne leur est attribué.

## Artefacts et méthode

- b60 : artefact16364979992,11267788 octets, SHA256`978239c9d87ad20e0a730df00e902a9d9007302f9e37a5bd41a4c3747f5355f6` ; empreinte source`595b222c76c95c33298825532375f0f2ecb2f739975dc2264464cee26487c4d5`.
- Série2/899 : artefact16365923723,12001916 octets, SHA256`11169b8f37da7c1638ebdee25ae3b8e82dd6731245839dff238e3f76c9a49446` ; empreinte source`c0d5f1c8a436474ab663fdc89f7a88ebd143894901bc8867c00375ee9ec58fef`.
- Reçus condensés : `priority-b60b274e-receipts.json`, `series-2-899b8ac5-receipts.json`. Journaux complets dans les artefacts, pas dans le chat.
- Couverture structurelle prioritaire : MOTO45/45, VALV23/23, GLOB24/27. Calcul reproductible par `scripts/sic-clarity-lot-5-quality.mjs <dossier> [stem]`, données decisive-coverage sauvegardées. La présence structurelle ne qualifie pas la clarté.
- Des preuves visuelles ont été inspectées directement ; aucune vérification complète d’un viewer livré n’est revendiquée. Site non publié, par instruction explicite.

## Propriété des producteurs et remises communes

L’inventaire initial des18 autres jeux et55 actions F a été lu avant tout nouveau rejeu (`remaining-inventory.*`). `f-family-ownership.json` recense les consommateurs des109 reçus F : DICO/subset-experiment sert aussi LP85 ; framed-contact LS20 sert LS19/WA30/TR87 ; stable-reference REWI sert UPST/CATR ; observed-actor-composition SS06/08/09 sert SS07. Ces producteurs restent inchangés. Les corrections de grammaire et du renderer sont remises en cas/tests ou patches pour le rapprochement commun.

## Contrôles historiques à ne pas réinterpréter

Premier gel de1ed37a : typage échoué avant le natif. Gel aaba4cd8 :18 niveaux/193 actions natifs exacts, mais19/20 tests ; tee masquait un échec d’assertion grammaticale. Le workflow a été corrigé avec bash/pipefail, puis b458 a passé27/27 et b60 a passé32/32. L’ancien report concaténait des candidats Observed alternatifs ; ce doublon n’était pas un défaut UI démontré. Le report actuel les garde séparés.

## Actions exactes à ouvrir dans Playground

Démarrer en mode SIC depuis L1. A désigne le compteur global de la session ; g désigne le geste du niveau.

- **MOTO** : L1 g3/A3 ; L2 g1/A7 et g3/A9 ; L3 g1/A14 ; L4 g2/A24 ; L6 g12/A56 et g13/A57.
- **VALV** : L1 g1–4/A1–4 puis g10/A10 ; L3 g8/A26 ; L5 g13/A42 ; L6 g15/A57.
- **GLOB** : L1 g1–4/A1–4 ; L4 g1–2/A11–12 ; L6 g43–44/A74–75 puis g48/A79.
- **CASC/GMAP** : fournir les repères définitifs après la revue899 ; parcours natifs déjà vérifiés, notes inchangées à ce stade.

Après chaque série, sauvegarder le SHA réellement rejoué, le résultat, les exemples avant/après avec preuves et la prochaine action exacte. Seule une relecture explicite peut faire progresser la note.

## Complément natif vérifié

GRAV599f4c67 :6 niveaux/80 actions exactsF, nouveaux faits et cadrages à relire contre efef. ONDE599f4c67 :6/44 exactF. KATA du même gel ne vaut aucun résultat complet ; le fichier `kata-599f4c67-regression.md` conserve cause et test. Reçus condensés : `series-34-599f4c67-receipts.json` et `series-7-9b66471f-receipts.json`.


## Contrôles 33769703 et 2d898871 — arrêt avant tout rejeu

- `33769703f14a066685ea052e31763f8829fb5f9b`, run `48480323188`, job `148926020036` : typage passé ; le contrôle d’existence arrête le job sur `tests/sic-chart-route-clarity.test.ts`, nom erroné du test `tests/sic-chart-route-explanation.test.ts`. Aucun rejeu KATA/CASC/GMAP effectué.
- `2d8988713d4fcee5ed7ddcdd08f516218a7a9848`, run `48480673712`, job `148927194794` : typage arrêté dans TRCP. `reviewEvidence && observeChannelMixtureProof(...)` pouvait être typé comme chaîne vide ; une branche conditionnelle explicite conserve exactement la même preuve sans cette valeur. Aucun rejeu TEQU/TR87/TRCP effectué.
- Prochaine action : vérifier le correctif TRCP et les 30 tests de la série 6, puis rejouer TEQU/TR87/TRCP depuis L1. Relancer ensuite KATA/CASC/GMAP avec le vrai nom de test. Aucun verdict de parcours n’est attribué à ces deux SHA.


## Reprises ciblées après les deux arrêts de contrôle

La source `8c289c99fb7b31258f3e5cf169e4ba15d622db12` corrige le typage TRCP ; les 30 tests locaux TEQU/TR87/TRCP/export passent, avec le typage ciblé TRCP. Le run `48481924547` doit établir les parcours natifs depuis L1. Le présent changement corrige ensuite le nom du test GMAP et programme KATA/CASC/GMAP. Prochaine action : récupérer les deux résultats, relire seulement les textes et preuves modifiés face aux revues intégrales déjà acquises, puis rattacher chaque note au SHA effectivement rejoué.


## Revues figées GRAV et ONDE sur 599f4c67

GRAV : 80 actions / 240 champs, note 3,7/5 sur le composé actif ; 32 candidats Observed mesurés séparément. ONDE : 44 actions / 132 champs, note 3,4/5 sur le composé actif ; 17 des 21 candidats Observed passent, les quatre fins attendent la mention de leur image d’animation. Les JSON et planches conservent les verdicts, exemples et ancres exactes. TRIA9b : revue 119 actions / 357 champs figée à 2,8/5 ; les 32 sélections non mesurées et les 19 marqueurs omis sont en correction propre, avec les 17 liens de départage ou de révision restants.

Prochaine action exacte : terminer les runs 48481924547 (8c289c99, TEQU/TR87/TRCP) et 48482008654 (2d56bdb4, KATA/CASC/GMAP), puis figer et rejouer les corrections ONDE/TRIA. Les corrections VC33/VOIS suivent leur revue complète, sans toucher les producteurs communs.


## Gel des derniers correctifs propres après interruption de l'exécuteur

Les séries finales sont vérifiées : 8c289c99 / run48481924547, TEQU/TR87/TRCP18 niveaux545actions, typage+30tests ; 2d56bdb4 / run48482008654, KATA/CASC/GMAP18 niveaux308actions, typage+51tests. Chaque comparaison F passe ses neuf contrôles. Les revues finales TEQU et TR87 ont été achevées sur305actions/915champs ; notes4,0/5 chacune, Observed proposés séparément. Leur sauvegarde a été interrompue par la mise hors ligne du shell et sera reprise depuis les journaux GitHub, sans prétendre relancer des contrôles locaux.

Ce gel conserve les corrections testées avant l'interruption : ONDE huit tests (condition A43, quatre images terminales) ; TRIA dix-huit tests avec104cycles natifs/split-hydrate (sélections, marqueurs, dix-sept départages) ; VC33/VOIS dix-huit tests (seuil de passage, réapprovisionnement, couleurs et cadrages). Les tentatives locales de typage ont été tuées avec137sansdiagnostic ; le typage global CI reste obligatoire. Les six fichiers VC33/VOIS ont été reconstruits depuis les blobs9b et les patches exacts ; CI doit les vérifier avant tout nouveau résultat.

Prochaine action exacte : suivre le rejeu ONDE/TRIA depuisL1 sur le SHA de ce gel, puis lancer VC33/VOIS avec les mêmes producteurs. Terminer les deltas CASC/GMAP/KATA et les revues des quatre derniers jeux, en conservant explicitement les contrôles d'image interrompus. Ne pas fusionner main, lancer la campagne109 ou publier le site.


## Checkpoint final des séries 4/7, puis 7b

Source `72ce3f1fafd481640a036b3a843b289280abccb0`, run48485082391, job148941852540 : typage +29/29tests réussis ; ONDE6/44 et TRIA6/119 exactsF, neuf contrôles vrais chacun. ONDE A43 exprime la condition d'inversion commune aux trois jauges ; A26/32/38/44 nomment Frame1. Les autres faits et les textes actifs sont inchangés. TRIA est en revue de delta.

CASC2d est relu intégralement par identité des95 reçus et revue des32Why modifiés : note3,7/5 ;93Why/93Check candidats, aucun Observed actif admis. KATA2d144actions relues : note3,8/5,144Why/144Check et144retours proposés ; comparaison des144 paires d'images efef→2d à terminer. GMAP2d reste2,9/5 : A66 comptait à tort dix connexions comme révélées, dont neuf seulement possibles. Le correctif de ce gel dit «1 additional connection.9 possible connections remain unconfirmed.» Les faits, la mémoire et le prochain geste restent identiques.

**Prochaine action exacte :** suivre le CI de ce gel VC33/VOIS/GMAP depuisL1 (19niveaux/457actions attendus ;41tests familiaux/export attendus). Il vérifie aussi les deux derniers garde-fous VC33/VOIS et le correctif GMAPA66. Après les parcours, récupérer et comparer les preuves archivées KATA/CASC/GMAP/ONDE/TRIA/VC33/VOIS, puis relire les seuls changements et sauvegarder le registre final et les repères Playground. Les images et les résultats TEQU/TR87 déjà relus seront reconstitués depuis les mêmes octets archivés, sans nouveau rejeu.


## Checkpoint des preuves récupérées et du natif db100123

Source `db10012306fd4073935c873605ff823b8c02942f`, run 48486866050, job 148947813644 : **41/41 tests et typage réussis**. VC33 finit 7 niveaux/192 actions, VOIS 6/196, GMAP 6/69 ; les neuf comparaisons F passent pour chacun.

La récupération des archives a vérifié 1 750 ancres brutes. KATA144, CASC95, GMAP69, ONDE44 et TRIA119 conservent exactement leurs images publiques et leurs crops avant/après aux sources comparées. VC33/VOIS conservent les images publiques ; 185 et47 crops modifiés sont retrouvés dans ces images, sans crop introuvable sur les388 actions. Quinze planches décisives sont sauvegardées avec les hashes et la source native dans `proof-recovery-manifest.json`. Le contrôle visuel du renderer commun reste à faire lors du rapprochement.

Les revues finales TEQU/TR87 sont maintenant sauvegardées (305 actions, 915 champs, notes 4,0/5 sur8c), ainsi que ONDE72ce (44 actions, 132 champs, note3,4/5). ONDE admet éditorialement32 Why,32 Check,8 Observed actifs et21 Observed proposés séparés. Les rapports et figures conservent les avant/après et preuves.

**Prochaine action exacte :** finir le delta GMAP/VOISdb100 et le supplément visuel TRIA72ce. VC33 garde trois défauts propres détectés dans sa dernière relecture : A46 doit conserver le retrait15→18 ; A178 doit relier le réapprovisionnement à la cible finale18 ; A99/A101 doivent exclure le transfert refusé dans cet arrangement, sans exclure l'arrangement entier. Corriger ces seuls producteurs/faits, puis rejouer VC33 seul depuisL1 (7niveaux/192actions attendus). Ne pas rejouer les autres jeux inchangés. Terminer ensuite le registre des21jeux et les repères Playground.
