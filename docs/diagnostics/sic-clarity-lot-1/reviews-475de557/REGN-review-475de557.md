# REGN — revue chronologique du reçu natif 475de557

## Résultat et périmètre

**132 actions, 396 champs relus séparément dans l’ordre, du niveau 1 au niveau 6.** Le reçu natif du [run 48466663429](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466663429), job `148880312237`, appartient au SHA propre `475de557a0086129a9bf0c3bd9283dd24c66c830`. Le parcours atteint six niveaux en **2 / 7 / 10 / 59 / 26 / 28 actions**. Trace et six préfixes identiques à F, plafonds conservés : 80 actions et 90 000 ms par niveau. Ce résultat fonctionnel ne qualifie aucune phrase.

| Champ | Candidat admis pour cette action exacte | Héritage conservé en orange |
| --- | ---: | ---: |
| Why | 1 | 131 |
| Check | 18 | 114 |
| Observed | 2 | 130 |
| Total | **21** | **375** |

**Note native limitée au texte des 132 actions : 2,0/5, provisoire.** Calcul : `(2 clarté + 2 fidélité + 1,5 enchaînement + 2,5 preuves + 1,8 couverture décisive) / 5 = 1,96`, arrondi à 2,0. La couverture mécanique vaut `13/37` moments avec triplet composé, faits et preuve préalable ; ce n’est pas le taux de champs admis. Les 25 variantes de Why rencontrées ont été lues. La note F historique (2,0/5, seulement A45 et A132 relues) reste conservée avec son propre SHA. L’égalité des deux notes ne mesure pas une amélioration du producteur : aucun code REGN n’a changé dans cette revue.

Les résultats et ancrages sont dans :

- [Catalogue des 396 décisions](REGN-editorial-475de557.json) : candidat et héritage exacts, verdict par champ, raisons, chemins de faits et empreintes des fragments natifs.
- [Vérification indépendante](REGN-editorial-verification-475de557.json) : reconstruction des 21 champs admis, égalité des sources communes avec le SHA natif, intégrité des textes et sélection des moments décisifs.
- [Note et limites](REGN-quality-475de557.json).
- [Preuve native complète](../native-475de557/REGN-source-proof.json.gz), [reçu](../native-475de557/REGN-receipt.json), [comparaison de parcours](../native-475de557/REGN-route-comparison.json), [lecture séquentielle](../native-475de557/REGN-reading.json).

L’empreinte SHA-256 du fichier de preuve compressé est `4442b630c57c7aff1790e89136620c90caa60e16139e25cb62f733add0099d7a`. La trace publique est `da4ea6f5c5907f172d7ba57c080bb7ba44d6cad3bed85579c19a7808e0885807`.

## Quelques comparaisons réellement admises

### A67, niveau 4 — pourquoi Right prépare Left

Ancien Why : “The next command depends on the board being in the same prepared arrangement as the earlier trial.”

Candidat admis : **“The test of Left requires the same arrangement to check whether Right changes the effect of Left.”**

La commande exécutée est Right. `choice.facts.phase=confirmA`, `a=ACTION4`, `b=ACTION3`, `refs=[23,21,24,32]` donnent la comparaison réelle. Ces références sont des révisions d’observation, **pas des numéros d’action à afficher**. La phrase identifie les deux commandes et le lien expérimental que l’ancienne version laissait implicite. Le Check est absent et reste orange. Observed conserve l’héritage, car le seul déplacement d’un motif supprime d’autres changements utiles.

### A3, niveau 2 — quelle arrivée a été réfutée

Ancien Observed : “The tracked piece was at column 54, row 58 after the command. The marker at column 7, row 58 did not predict a new arrival for it.”

Candidat admis : **“The tracked piece at pixel (54, 54) moved to pixel (54, 58). It did not cover the indicated position at pixel (7, 58).”**

`receipt.nativeCheck.observationFacts` contient `from=[106,106]`, `actual=[106,114]`, `indicated=[12,114]`, `status=contradicted`. Ces centres sont exprimés en coordonnées doublées ; `p/2+1` est ici le bon passage aux coordonnées affichées. La source du retour est exactement celle utilisée par `composePreparedReturn`, sans inférence à partir du résultat officiel. Le même contrôle admet Observed A41 avec `indicated=[22,120]`, soit `(12,61)`.

### A44, niveau 4 — combien de silhouettes garder fixes

Ancien Check : “Check whether the piece at column 8, row 62 covers column 7, row 62 while the matching pieces stay in place.”

Candidat admis : **“Check whether the piece at pixel (8, 62) covers pixel (7, 62) while 3 matching pieces stay in place.”**

`preview.peers=[[14,90],[14,114],[108,122]]` établit exactement les trois silhouettes comparées. Ailleurs, lorsque `peers=[]`, le candidat retire la condition héritée sur des pairs inexistants. Ces améliorations concernent seulement les Check à coordonnées entières. Les sept Check à centre fractionnaire restent orange : la phrase parle d’un « pixel » qui n’existe pas à cette position fractionnaire ; il faut localiser le centre ou la silhouette, sans arrondi inventé.

Actions admises : Why **67** ; Check **3, 27, 30, 35, 41, 44, 46, 47, 48, 49, 50, 52, 53, 54, 56, 57, 72, 73** ; Observed **3, 41**. Aucune action n’a ses trois champs admis.

## Lecture des enchaînements et premier lien manquant

| Parcours relu | Ce que le lecteur doit encore deviner | Faits réellement disponibles |
| --- | --- | --- |
| L1 A1–2 | Quelle forme les directions contrôlent ; quel changement physique accompagne la première fin de niveau. | `controls.available/prior`, positions et couleur du motif, images de retour et résultat hérité. |
| L2 A3–9 | Pourquoi réemployer Left pour le marqueur ; comment l’échec du marqueur conduit à comparer les commandes ; à quelles commandes correspondent les compteurs à égalité. | `preview.witness.command/before/after`, `comparison.probe/alternative/*Returns`, retour contradictoire A3. |
| L3 A10–19 | Pourquoi Left est retesté après A10 ; ce que prépare A16 avant le vrai essai A17. | Compteurs locaux de la nouvelle comparaison ; `depth=1`, essai `ACTION4`, références de configuration et `matched`. |
| L4 A20–44 | Quelle expérience chaque retour vers une configuration connue prépare ; pourquoi la stagnation amène à tester Action 7 ou Right sur les pièces voisines. | `frontier.question.probe/target`, `cause`, `selected`, `selection.withoutMeasuredDirection`, témoins de preview. |
| L4 A45–61 | A45 prépare un contact avec la pièce `(54,58)` pour tenter `(54,62)`, puis A46 bascule vers un test de marqueur : la phrase ne relie pas le retour de l’approche au changement d’expérience. | `step`, `nextTest`, `guard`, `cause`, contrôle natif et témoin de preview suivant. Ne pas inventer un abandon causal absent des faits. |
| L4 A62–74 | Pourquoi une nouvelle mesure de l’indicateur est nécessaire ; comment A67 prépare A68 ; ce que le contrôle sans Right doit confirmer. | `cue`, `stationary/moved`, `a/b`, `expected`, `prepEffect`, références de l’expérience. A67 nomme enfin le lien, mais A68 le rend de nouveau ambigu. |
| L4 A75–78 | Quelle relation les comparaisons de commandes établissent avant la fin du niveau. | Compteurs d’essais, positions/retours physiques et réserve de l’héritage sur la victoire. |
| L5 A79–89 | Pourquoi retester Left ; pourquoi A83 et A84 n’ont plus de raison composée ; quel effet Action 7 doit produire sur la stagnation. | Famille `sic_recheck_directional_controls` sans `choice`, `cause/selected/selection` pour la mobilité. |
| L5 A90–92 | Où est la limite, quelle arrivée est tentée, puis pourquoi le plan change après l’échec. A92 indique même une mauvaise entrée à cause du repère de coordonnées. | `goal.rim`, `landing`, `previousReturn`, `choiceBasis`, `scoreParts`, puis `configuredTransfer.entry/exit/step`. |
| L5 A93–104 | Quel geste est un retour connu et quel geste est le test restant ; combien de pas préparatoires restent après chaque retour. | `comparison.probe`, `depth`, `previousChange`, contrôle `matched`, décision et texte hérité. |
| L6 A105–132 | Pourquoi le chemin de préparation augmente de 2 à 5 gestes ; pourquoi le dernier Right de préparation n’est pas encore le Right de test ; quel effet physique achève le jeu. | A111–112→113, A115–117→118, A120–123→124, A126–130→131 ; compteurs à A132, animation de fin et état officiel. |

Les deux lacunes historiques F sont confirmées sur la même action : **A45** décrit un contact préparé sans sa pièce et sa destination, puis imprime une longue égalité de scores ; **A132** dit “6 tests equal 6 tests” au lieu de nommer Left et Right, et Observed se réduit à “SIC completed level 6.” L’ancien résultat conservait la barre devenue plus haute de six pixels, les autres barres stables, le passage du contour rouge au blanc sur deux frames, et l’incertitude sur la condition exacte de victoire.

## Cas pour l’intégration commune et tests proposés

Les identifiants `R01` à `R13` sont portés par chaque champ du catalogue. Ils ne sont pas des critères de comportement en production ni des admissions de familles.

| Cas | Producteur ou rendu commun | Correction à préparer et test proposé |
| --- | --- | --- |
| R01 | `choice-input-rationale.ts`, raisons des contrôles et compositions | Nommer les commandes et la portée des compteurs ; expliquer le but de la comparaison de formes. A11 doit distinguer son compteur local du Left déjà exécuté. Tester `Left=Right=6`, `Right=0 < Left=1`, et deux comparaisons distinctes sans changer les commandes. Pour le suffixe, reconstruire les faits du contexte utilisé avant de proposer une phrase courante. |
| R02 | Préparation d’essai public et `prepared.return_to_open_experiment` ; retour commun | Capturer la configuration/commande cible, le geste préparatoire, son contrôle et le nombre de pas après retour. Tester A111→113 et A126→131 : après la dernière préparation le test reste « pending » ; le retour connu ne compte jamais comme le nouvel essai. Une contradiction doit arrêter la continuité annoncée. |
| R03 | `preparedChoiceRationale`, preview et termes de site | Relier explicitement la commande au témoin d’arrivée, conserver « ici » ou « niveau antérieur ». Tester deux témoins de commandes différentes sur la même forme ; un centre `[19,114]` doit être décrit comme centre de silhouette, pas pixel `(10.5,58)`. Zéro pair retire la clause ; trois pairs ne deviennent pas un seul. |
| R04 | Mobilité dans `preparedChoiceRationale` | Relier `cause` à `selected.at`, à l’absence de direction mesurée et à l’effet sur une pièce voisine. Tester même stagnation avec `withoutMeasuredDirection` vrai/faux et une pièce différente ; ne pas déduire un rôle contrôlé du retour futur. |
| R05 | Attachement du réexamen directionnel | A83–84 ont une décision native et une raison héritée, mais `choice=null`. Capturer la raison au point de sélection et la lier à l’interface qui n’a pas changé. Test natif d’attachement avant commande, y compris si le retour ne change pas le board. |
| R06 | Approche de mécanisme dans `choice-prepared-rationale.ts` | A45/A51 : relier acteur `(54,54)`, pièce `(54,58)`, destination projetée `(54,62)` et objectif d’accès encore hypothétique. Expliquer les facteurs retenus d’une égalité de rang et l’ordre de départage, sans longs flottants. Tester deux plans à même rang mais commandes de contact distinctes, et une approche arrivée sans déplacement de la pièce. |
| R07 | Indicateur non encore expliqué | A62/A65 : utiliser `cue.origin/site`, commande, comparaisons `stationary/moved` et but d’arrivée, avec preuve de nouvel affichage. Tester zéro mesure, deux retours changés sans retour stationnaire, puis arrivée non identifiée. Ne pas prétendre « jamais testé » lorsque deux mesures existent. |
| R08 | Limite territoriale | A90–91 : montrer limite, préparation, arrivée hypothétique et facteurs de sélection utiles ; garder l’analogie comme hypothèse. Tester mêmes facteurs sauf longueur/accès, puis `actorMatched=true` mais `crossed=false` : la préparation confirmée ne confirme pas le transfert. |
| R09 | Comparaison préparée A/B | A67 est meilleur, A68 reste ambigu. Tester `a=Right`, `b=Left` pour que le test courant Left compare son propre effet avec/sans Right. Tester `confirmControl` séparément et expliciter le retour initial visé. |
| R10 | Coordonnées de transfert configuré | **Erreur vérifiée A92.** `configurable-transfers.ts` utilise les positions pixel des entités, les dimensions de la grille et `same(position, step.to)`. `entry=[14,37]` et `step.to=[11,60]` doivent devenir `(15,38)` et `(12,61)` en affichage à base 1 ; la branche utilise à tort le helper de centres doublés et produit `(8,19.5)`. Test croisé avec preview `[106,106] → (54,54)` pour empêcher une correction globale du mauvais repère. Conserver les deux sites du transfert et la condition d’arrivée avant d’admettre. |
| R11 | Attentes publiques et préparées | Combiner, selon les faits, positions/apparence des formes avec animation/board final et commandes disponibles. Les Check absents des approches doivent être produits avant la commande. Tester préparation où la pièce cible doit rester fixe et acteur doit atteindre la position de contact. |
| R12 | `prepared-return.ts`, `resolution-reasoning.ts`, retours natifs | Garder les observations de silhouette, marqueur, pairs, zone temporaire et incertitude d’identité lorsque le suivi échoue. Tester A44 : silhouette initiale encore visible mais identité non retrouvée, zéro des trois pairs intact ; aucune arrivée ou stabilité d’identité ne doit être inventée. Tester A11 : animation change, board final inchangé, zone temporaire conservée. |
| R13 | Retour physique d’achèvement | Conserver le changement physique attesté dans les frames de l’ancien niveau et la réserve sur la condition de victoire, puis l’achèvement officiel. Tester A132 avec frame physique retirée : seul le fait officiel reste admissible, aucune variation de barre ne doit venir du nouveau board. |

## Reproduction et reprise

Depuis la racine du dépôt, Node 24 :

```bash
node docs/diagnostics/sic-clarity-lot-1/reviews-475de557/verify-REGN-editorial-475de557.mjs
```

Ce contrôle ne rejoue aucun jeu et ne décide aucun verdict éditorial. Il vérifie l’égalité exacte avec les données gelées, les sources communes du SHA natif, les faits des champs admis et le calcul de couverture. Il refuse de réinterpréter le reçu avec un producteur commun modifié. Le booléen `sourceFactsComposeText=false` dans la preuve historique est conservé ; la vérification additionnelle documente séparément les branches de preview/confirmA et les deux retours contradictoires reconstruits.

Branche de travail : `codex/sic-clarity-lot-1`. SHA natif vérifié : `475de557a0086129a9bf0c3bd9283dd24c66c830`. Les nouveaux fichiers de revue sont à intégrer par le responsable du lot ; leur commit de sauvegarde n’est pas le SHA de la session native. Aucun changement sur `main`, aucune campagne complète ni publication du site.

**Prochaine action exacte côté intégration commune :** ouvrir REGN A45, puis A46, et vérifier `step`, `nextTest`, `guard` et le témoin de preview avant de reformuler la chaîne. Traiter ensuite le repère A92 avec le test croisé de coordonnées. Rejouer REGN depuis L1 seulement après le changement commun, sur le SHA d’intégration, et comparer ses 132 champs à ce dossier.

Actions à ouvrir dans le lecteur local Playground, une fois les données de revue chargées :

- `/sic-lot-1-review.html?game=REGN&action=3` : Check et Observed admis, Why orange.
- `/sic-lot-1-review.html?game=REGN&action=45` : approche/contact encore incomplet ; avancer à A46.
- `/sic-lot-1-review.html?game=REGN&action=67` : Why de préparation admis ; avancer à A68.
- `/sic-lot-1-review.html?game=REGN&action=92` : erreur de coordonnées commune conservée orange.
- `/sic-lot-1-review.html?game=REGN&action=126` : dérouler jusqu’à A132 pour suivre préparation, vrai essai et fin.

Ces chemins décrivent le lecteur retenu et ne prouvent pas une publication hébergée. La revue a comparé le texte et les faits dans les artefacts ; elle ne revendique pas une inspection visuelle exhaustive des animations dans le navigateur.
