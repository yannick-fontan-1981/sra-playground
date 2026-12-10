# GMAP — expliquer pourquoi la carte conduit à une nouvelle exploration

## Reprise

Branche `codex/sic-clarity-lot-5`. Le ledger **7f8293b2** est figé séparément avec ses cinq réserves. Ce correctif touche uniquement le producteur propre de carte et son helper ; le pilote indiquera le nouveau SHA dans REPRISE. Aucun score ni verdict blanc n’est modifié avant le nouveau rejeu natif.

Le manque apparaît à **A33, A42, A47, A56 et A66** : Check demandait une fin de niveau, mais le retour de carte ne disait ni que le compteur restait inchangé ni ce que la carte avait ajouté pour autoriser le prochain détour coloré.

## Faits ajoutés

Le retour conserve le niveau et les deux valeurs égales du compteur officiel. Le recalage permet de comparer les salles et connexions anciennes avec celles qui sont effectivement mesurées sur la nouvelle carte. Les ajouts sont des éléments nouvellement exposés à SIC ; le texte ne prétend pas qu’ils viennent d’être créés dans le jeu.

La possibilité de tester un nouveau marqueur coloré est calculée sur cette carte retournée avec le même calcul de chemin public, les obstacles, les liens ouverts, les salles déjà reconnues, les visites et l’inventaire déjà présents dans la mémoire native. Elle ne choisit et n’exécute aucune action. Le texte dit «can begin» : le test devient possible, sans annoncer son résultat. Le test compare ensuite cette possibilité avec la prochaine proposition native obtenue depuis cette seule observation. Aucune observation future n’entre dans la phrase.

| Retour | Niveau continué | Salles supplémentaires | Connexions supplémentaires | Test permis |
|---|---:|---:|---:|---|
|A33|4|6|8|ACTION4, 2 geste(s), marque (36,17), indice de palette 6|
|A42|5|5|6|ACTION1, 1 geste(s), marque (33,17), indice de palette 10|
|A47|5|6|8|ACTION1, 1 geste(s), marque (39,14), indice de palette 12|
|A56|6|10|12|ACTION1, 1 geste(s), marque (24,20), indice de palette 10|
|A66|6|6|10|ACTION1, 1 geste(s), marque (48,16), indice de palette 12|

À **A66**, le pas de la carte passe de 6 à 5. Le calcul conserve les 18 connexions communes, les 2 liens déjà ouverts et les 2 visites. La route vers l’orange passe par une connexion compacte encore non confirmée ; le retour le dit explicitement. Les trois recalages **A44/A49/A58** n’ajoutent aucun élément : aucune nouvelle salle ni nouvelle exploration n’est inventée pour eux.

## Avant / après avec preuves

### Action 33

**Proposé sur 7f8293b2, conservé orange dans son ledger**

> The alignment of the maps at the initial mark at pixel (18, 35) matches 6 visible connections. The returned position cue confirms the room at pixel (30, 23). The room at pixel (30, 23) matches the projected room at pixel (39, 20) on the earlier map. The next route can begin from the room at pixel (30, 23).

**Nouveau candidat composé sur le retour public retenu**

> The game did not record the completion of level 4. The returned map showed 6 additional rooms and 8 additional connections. The alignment of the maps at the initial mark at pixel (18, 35) matches 6 visible connections. The returned position cue confirms the room at pixel (30, 23). The room at pixel (30, 23) matches the projected room at pixel (39, 20) on the earlier map. The color of the magenta mark at pixel (36, 17) matches the color of the unverified connection. The visible slots do not contain magenta. Right can begin the route of 2 moves from the room at pixel (30, 23) to test the magenta mark at pixel (36, 17).

Preuve 7f : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `74780949`, `232748` octets, SHA-256 `02bceb6d61a1a8d4b1bcb20b20d72814cf93442ff8a3cf1d1f52a051be75e19d`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:33:frame:a3793e6cb06877a5`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:34:frame:5ae46fbb151cc489`. Les faits détaillés, les éléments ajoutés et le chemin permis sont sauvegardés dans le JSON compagnon.

### Action 66

**Proposé sur 7f8293b2, conservé orange dans son ledger**

> The alignment of the maps at the initial mark at pixel (13, 36) matches 18 visible connections. The returned position cue confirms the room at pixel (48, 21). The room at pixel (48, 21) matches the projected room at pixel (54, 20) on the earlier map. SIC keeps 2 open connections for the next route. SIC keeps 2 recorded visits. The next route can begin from the room at pixel (48, 21).

**Nouveau candidat composé sur le retour public retenu**

> The game did not record the completion of level 6. The returned map showed 6 additional rooms and 10 additional connections. The alignment of the maps at the initial mark at pixel (13, 36) matches 18 visible connections. The returned position cue confirms the room at pixel (48, 21). The room at pixel (48, 21) matches the projected room at pixel (54, 20) on the earlier map. SIC keeps 2 open connections and 2 recorded visits for the next route. The color of the orange mark at pixel (48, 16) matches the color of the unverified connection. The visible slots do not contain orange. Up can begin the route of 1 move from the room at pixel (48, 21) to test the orange mark at pixel (48, 16). The route includes an unconfirmed connection.

Preuve 7f : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `86645782`, `462800` octets, SHA-256 `c36b523917e4c8d5c666ee499074008bd6700ba0d77a940aaf409103f73ed7e1`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:66:frame:5c0c6ea84d9f4d7b`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:67:frame:2d9bf7c54a09cfdf`. Les faits détaillés, les éléments ajoutés et le chemin permis sont sauvegardés dans le JSON compagnon.

## Vérification

**17/17 tests ciblés**, sortie 0. Les 14 contrôles antérieurs restent verts. Les trois nouveaux contrôles exercent les cinq retours réels et leur prochaine proposition, les trois recalages sans ajout, la sérialisation avec ordre de propriétés inversé et les refus de faits inventés. Les 22 retours retenus conservent les positions possibles, les liens ouverts et les visites du parcours natif d’origine. Les tests couvrent aussi les rasters manquants, les mauvaises ancres, le changement de niveau et l’ambiguïté de position.

Le fixture porte le SHA 899 ; toutes ses images avant/après/animation et commandes utilisées ici ont été comparées avec le SHA 7f et sont identiques. Le contrôle local réexécute des hooks `record`, puis cinq propositions ; ce n’est pas le nouveau parcours complet. Le typecheck global appartient au gel du pilote. Les deux annotations `i: number` déjà corrigées sur 7f sont préservées dans le helper livré. `git diff --check` ciblé : sortie 0.

## Prochaine action exacte

Geler avec **KATA/CASC/GMAP**, rejouer les trois jeux depuis le niveau 1 sur le nouveau SHA et comparer GMAP aux **6 niveaux / 69 actions** de F. Dans Playground ouvrir **GMAP L4 A33–35**, **L5 A42–49**, **L6 A56–59 et A65–69**. Relire chaque Observed corrigé avec son Check, puis la décision suivante, avant toute nouvelle note ou admission blanche. Le ledger 7f et ses cinq réserves restent inchangés comme état antérieur.
