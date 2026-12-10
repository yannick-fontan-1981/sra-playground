# GLOB — revue du delta 7f8293b2

## Résultat vérifié et périmètre

**Six niveaux et 79 actions, parcours identique à F.** Source `7f8293b2ffd15077414e98a827f1f7c50bc97ba4`, branche `codex/sic-clarity-lot-5`, run `48476838310`. Les niveaux comptent `[4,2,4,2,19,48]` actions. Tous les contrôles natifs sont vrais : source propre, départ L1, niveaux terminés, actions, effets publics, préfixes, budgets et audit complet. Trace `6fb3f6be470fc772e2ab9adb751ef63530045c3a49b67df2889a7b82ef2ae382`. Empreinte de source `3e59111bf6aa5105f83479c05301eb15ee4ec3cbbe30b728405d70f4b933fafd`. Le CI passe **35/35 tests et le typage complet**.

Artefact `16368867565`, SHA256 du ZIP `271f38d18ab88c3d77ae0eba30b33d19622369cb83a34b61e3b54bc249957e90`. Les localisateurs du JSON désignent les octets exacts de `series-2b.jsonl.audit.jsonl`.

La [revue complète b60](glob-b60b274e-review.md) est reprise après vérification des **79 couples** : commandes, familles, textes hérités, faits du choix, faits du retour, images avant/après, animations et preuves sont identiques. Les 79 anciens et 79 nouveaux localisateurs sont vérifiés par SHA256. **Seuls six Check et six candidats Observed changent**, aux actions 1,3,5,7,9,11. Les 79 Why et les 79 Observed effectivement composés sont inchangés. La reprise couvre donc 237 champs, dont six relus après modification ; les six autres retours propres non modifiés conservent leur revue précédente.

Les six plateaux avant/après ont été vus de nouveau. Les six cadrages sont comparés pixel par pixel au témoin public. Les images des autres actions ne sont pas déclarées revues visuellement pendant ce delta ; leur identité exacte autorise la reprise des réserves précédentes.

## Verdicts séparés

| Champ | Candidats acceptables après cette revue | Changement depuis b60 |
| --- | ---: | --- |
| Why composé | 57/79 | Aucun : 22 réserves conservées, dont les deux Why absents A74/A75. |
| Check composé | 68/79 | Les six Check de placement passent ; 11 réserves communes restent ouvertes. |
| Observed composé actuel | 53/79 | Aucun : les 26 autres champs gardent leur réserve. Les six placements restent des comptes de pixels. |
| Observed propre proposé | 12/12 | Les six placements passent séparément ; les six exécutions conservent leur verdict antérieur. |

**Aucune admission automatique en blanc et aucun raccordement au renderer.** Les statuts du JSON distinguent le texte acceptable du champ effectivement admis. Le retour proposé ne remplace pas le compte de pixels actuellement affiché. Les comptes ci-dessus sont des décisions éditoriales sur le périmètre relu, pas une couverture globale du lot.

## Pourquoi les six corrections passent

À A1, l'ancien Check était : « Check that the piece appears at pixel (29, 18). Check that the shapes of 12 displayed instructions and the other nodes stay unchanged. » Le nouveau est : « Check that the piece appears at pixel (29, 18). Check that the shapes of 12 displayed instructions stay unchanged. Check that the other nodes stay unchanged. » Les trois questions sont indépendantes. Le lecteur n'a plus à deviner si « unchanged » s'applique aux formes des instructions seulement ou aussi à l'état des autres nœuds.

Le candidat Observed suit la même séparation : « The magenta piece appeared at pixel (29, 18). The shapes of 12 displayed instructions stayed unchanged. The other nodes stayed unchanged. The confirmed placement allows the run of the displayed program with Space. » Il répond d'abord à l'apparition de la pièce au point demandé, puis aux deux conservations mesurées, et explique pourquoi Space est maintenant un test disponible. L'ancien composé actuel reste « 312 pixels changed. » : ce compte seul ne répond pas à ces questions.

Les preuves confirment la précision « shapes ». Pour chacune des six actions, les quatre pixels du nœud choisi passent de la valeur5 à6, soit du noir au magenta. Les **33 autres nœuds** restent identiques. Chaque instruction garde le même support géométrique de 23 pixels, mais sa couleur passe du gris au vert ; le cadre de la première instruction passe de4 à0, gris foncé à blanc. Une assertion portant sur toute l'apparence des instructions serait donc fausse. Les faits `placement.instructionsUnchanged` sont ici interprétés selon le contrôle réellement utilisé : positions des nœuds, boîtes d'instructions et mot de formes identiques, indépendamment du surlignage.

| Action | Niveau | Pièce après le clic, coordonnées affichées | Instructions conservées | Cadre de comparaison, coordonnées zéro-based |
| --- | ---: | --- | ---: | --- |
| A1 | 1 | pixel (29,18) | 12 | `[2,17,29,48]` |
| A3 | 1 | pixel (32,13) | 12 | `[2,12,32,48]` |
| A5 | 2 | pixel (32,33) | 5 | `[2,32,32,48]` |
| A7 | 3 | pixel (35,18) | 5 | `[2,17,35,48]` |
| A9 | 3 | pixel (23,6) | 5 | `[2,5,23,48]` |
| A11 | 4 | pixel (14,11) | 4 | `[2,10,14,48]` |

Chaque cadre contient le nœud choisi et la première instruction. Il correspond exactement à l'image avant et à l'index0 de l'animation, également identique au plateau stabilisé. Les 33 autres nœuds et toutes les instructions sont vérifiés sur le plateau public complet, au-delà du seul cadre illustratif. Les rectangles de focus sont relatifs à ce recadrage ; ils ne doivent pas être interprétés comme des coordonnées absolues du plateau.

## Note liée à ce SHA

La note reste **3,2/5 provisoire pour les 79 actions de source7f** : clarté3, fidélité3, enchaînement2,5, preuves3, présence décisive4,4. Le correctif supprime l'ambiguïté des six Check et change leur verdict, mais ne résout pas les autres pertes de contexte ou les lacunes communes. Aucun gain des Observed proposés n'est crédité au rendu actuel.

La présence décisive est recalculée avec le sélecteur existant : **24/27 moments**, 23 variantes, score4,4. Elle mesure la disponibilité structurelle, distincte de la fidélité et de l'admission. Les deux Why manquants A74/A75 restent dans le producteur commun. Les réserves chronologiques A13,19,31,37–39,59–61,69–70,74–75,77–79 sont conservées dans [glob-review.md](glob-review.md), avec leurs faits et propositions de tests antérieurs. La note historique F et les autres jeux ne sont pas modifiés.

## Reprise et actions Playground

**Prochaine action exacte :** sauvegarder cette revue et son SHA sur la branche dédiée ; aucune correction propre supplémentaire n'est requise par ce delta. À l'intégration commune, raccorder `readProgramOriginReturn` puis `composeProgramOriginReturn` aux références exactes du retour, valider chaque champ séparément et préserver les textes hérités des cas encore incomplets. Les régressions doivent distinguer forme et couleur d'instruction, conservation des autres nœuds, absence de témoin de destination et progression officielle seule. Ce lot ne modifie ni ce hook commun ni les producteurs de recheck/composition.

Pour ouvrir précisément le changement dans Playground : **GLOB L1 A1→A4, L2 A5→A6, L3 A7→A10, L4 A11→A12**. Lire d'abord Check au placement, puis le candidat Observed séparé dans l'artefact ; le panneau actuel reste inchangé pour Observed. Pour les réserves communes : **L5 A13/A19/A31 ; L6 A59→A63, A69→A79**, en particulier les Why/Check absents A74/A75 et la cause exacte de la fin A79. Le JSON conserve toutes les actions intermédiaires dans l'ordre.
