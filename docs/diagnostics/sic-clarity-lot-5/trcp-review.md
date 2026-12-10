# TRCP — ouverture, mélange et sorties

## Reprise et portée

Branche : `codex/sic-clarity-lot-5`. Source de départ : `966661d1a2537918c5bb9be20f980efafdabd2ef`. Le SHA de livraison sera celui du gel atomique du lot, consigné par le pilote dans REPRISE.

Reçus et notes F lus avant ce travail : source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`, TRCP 6 niveaux / 240 actions. Les comparaisons historiques portent sur A1, A143 et A240 ; les faits supplémentaires A2 et A192 ont aussi été lus et testés. Note F **1,9/5**, historique sur les trois actions comparées, inchangée. Le premier manque chronologique connu est A1 : le composé indiquait «18 pixels changed» sans dire si la cellule s’était ouverte ni quel geste suivait. Les autres actions ne sont pas déclarées relues.

Le code modifie uniquement `paired-channels.ts` et son helper propre. Ni choix d’action, ni route, ni recettes acquises, ni verdicts natifs ne changent. Les preuves de retour sont ajoutées dans `resolutionObservation`, sous `sic.paired-channels-return.v1`. Le lecteur et le compositeur sont livrés sans raccord au rendu partagé ni admission automatique en blanc.

## Ce qui change

- Why distingue les ouvertures encore nécessaires sur cette route du coût du plan initial. Les sources et sorties sont situées par leurs boîtes réellement capturées. La recette est une observation antérieure liée à ses références, pas un résultat déjà obtenu au clic courant. Toutes les couleurs sont des indices rendus avec la palette publique du replay.
- Check est indépendant : cellule qui s’ouvre, couleur attendue au mélange ou à la dernière sortie, travail restant et préservation des autres sorties.
- Observed remesure la cellule, les deux sources, chaque sortie et les cellules restant fermées. Une cellule de la bonne couleur ne suffit pas à confirmer le mélange : les deux sources doivent participer suivant le même test de pigments que le producteur natif. Le retour dit quelle ouverture est ensuite prévue.
- Les 4 autres circuits de F143 et les 5 autres sorties ne sont pas confondus. La préservation porte sur la couleur comptant le plus de pixels, comme la mesure héritée ; elle ne prétend pas préserver chaque pixel.
- À la fin, l’image doit appartenir à l’ancien plateau, conserver ses séparateurs et les autres sources, montrer la cellule ouverte et toutes les sorties remplies. L’ordinal du frame reste celui du paquet original. Le compteur officiel sans cette image conserve l’ouverture et le remplissage comme non confirmés.

### Convention des coordonnées

`Tile.point` est l’origine zéro-indexée de la tuile ; l’action native clique `point + floor(pitch / 2)`. L’héritage imprimait directement l’origine sous «column/row». Le nouveau texte imprime le centre du rectangle réel, en pixels humains indexés à partir de 1. Les boîtes manquent dans le petit corpus F : les exemples avec boîtes 3×3 des tests sont explicitement synthétiques. Aucune de ces coordonnées de test n’est annoncée comme le centre réel de F143 avant replay.

## Comparaisons historiques sur la même action

### TRCP L1 / action 1

**Why hérité**

> 6 closed cells remain on the planned route to the outlet at column 38, row 39. Selecting this cell tests whether the planned connection can be opened.

**Why composé F**

> The connection of 1 matching outlet requires 6 openings. Check whether the click opens the cell at pixel (22, 27). The selected route preserves the separation of 2 other channels. The selected layout minimizes the count of the openings among the compared layouts. The selected layout requires 24 openings.

**Check hérité**

> The selected cell at column 22, row 27 should open. The plan then has 5 closed cells left before the outlet at column 38, row 39.

**Check composé F**

> (absent)

**Observed hérité**

> The selected cell at column 22, row 27 opened. The planned route has 5 closed cells left. The next one is at column 22, row 31.

**Observed composé F**

> 18 pixels changed. The return supported the prediction after Click.

**Preuve** : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:03590df58a79831a` ; détail `candidate.jsonl.audit.jsonl`, offset `0`, `102916` octets, SHA-256 `291baafe8311e755ed071c2f8443c08c62cfdcc34509a034ad698db9f029d1ff` ; retour `candidate.jsonl.audit-events.jsonl`, offset `77048`, `12191` octets, SHA-256 `520195c00e98991f86d78d2366fd80f98148add721df89d02385b58c71dc2a6f`. Archive `choice-rationale-lot-15-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `2703967d499175048e4131863070bc6af737b6beb0a31ba856a022376c68e55f`.

### TRCP L5 / action 143

**Why hérité**

> The light gray and cyan source paths meet at this cell. 2 closed cells remain on the planned route to the outlet at column 30, row 20.

**Why composé F**

> The mixture of 2 sources requires the opening at pixel (30, 35). The cyan pigment and the light gray pigment produced the cyan color. The selected route preserves the separation of 4 other channels. The selected layout minimizes the count of the openings among the compared layouts. The selected layout requires 54 openings.

**Check hérité**

> Check whether the selected cell opens and the predicted cyan mixture appears. Check whether the other outlets keep their colors.

**Check composé F**

> (absent)

**Observed hérité**

> The selected cell at column 30, row 35 opened. The opened cell shows cyan, the predicted mixture. The other 5 outlets kept their dominant colors. The planned route has 1 closed cell left. The next one is at column 30, row 23.

**Observed composé F**

> 73 pixels changed. The return supported the prediction after Click.

**Preuve** : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:143:frame:7f93301c32ac0773` ; détail `candidate.jsonl.audit.jsonl`, offset `41673628`, `367303` octets, SHA-256 `58ea30b220cd083ffccf02dc2c33409943f5ef1adf06769bbef5e16144ff4f6e` ; retour `candidate.jsonl.audit-events.jsonl`, offset `40674858`, `96306` octets, SHA-256 `a487173ba64412a4cb947ba6d2ea8033b477ec2390a966369d98b7c5c686e982`. Archive `choice-rationale-lot-15-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `2703967d499175048e4131863070bc6af737b6beb0a31ba856a022376c68e55f`.

### TRCP L6 / action 240

**Why hérité**

> This is the last closed cell on the planned route to the outlet at column 45, row 47. Earlier openings established the connection up to this point.

**Why composé F**

> The connection of 1 matching outlet requires 1 opening. The earlier selections opened 4 cells. The selected route preserves the separation of 5 other channels. The selected layout minimizes the count of the openings among the compared layouts. The selected layout requires 49 openings.

**Check hérité**

> The selected cell should open and the outlet at column 45, row 47 should turn yellow.

**Check composé F**

> (absent)

**Observed hérité**

> The winning animation shows all 7 marked outlets filled with their planned colors after this cell opened. The game recorded another completed level.

**Observed composé F**

> SIC completed level 6.

**Preuve** : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:240:frame:a086ad3cdb7a3366` ; détail `candidate.jsonl.audit.jsonl`, offset `73192964`, `393027` octets, SHA-256 `04452e7e96475a1375a74b0493de0463914370879a8f547433a361dc59fccf00` ; retour `candidate.jsonl.audit-events.jsonl`, offset `72353176`, `93647` octets, SHA-256 `d4ada426b8cec39a263dee810bb237a753a2694f6e5d3b611bbb78628f73a7d9`. Archive `choice-rationale-lot-15-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, SHA-256 `2703967d499175048e4131863070bc6af737b6beb0a31ba856a022376c68e55f`.

## Après : assertions vérifiées et limites

La fixture F retient les faits natifs et leurs preuves. Avec une palette de test volontairement différente, A143 compose «The earlier test produced green from the red pigment and the blue pigment», puis un Check de l’ouverture et du vert attendu. Le code ne contient aucun mot de couleur hérité. Les véritables noms de F143 attendent sa palette de replay.

Une scène synthétique séparée vérifie ce retour complet :

> The selected cell at pixel (13, 5) opened. The selected cell showed green. The measured mixture matched the prediction. The other outlet kept the same color with the largest count of the pixels. The remaining route requires 1 opening. SIC can test the opening of the next cell at pixel (17, 5).

Ce texte démontre les relations de preuve, pas les pixels de F143. Les références avant/après, rectangles, couleurs dominantes et leurs effectifs, changements de pigment par source, sorties prévues, cellules encore fermées et frame exact sont conservés dans le retour typé. Le lecteur refuse les références différentes, les tableaux mal formés, une fausse participation des sources et une fin sans frame.

Validation locale : **16/16 tests** sur les 6 nouveaux tests, 2 tests de mélange et 8 tests de transfert natif, dont palette et géométrie transformées. Après le dernier ajustement purement verbal, **8/8** tests nouveaux/mélange ont été relancés. Journaux : `sic-trcp-tests.log` et `sic-trcp-final-tests.log` à joindre à l’artefact de série. `git diff --check` ciblé : exit 0. Aucun typecheck global concurrent : le typage final appartient au gel du pilote. Aucun replay depuis L1 effectué par cet agent ; aucun score post-correction et aucun blanc accordé.

## Cas commun à rapprocher

`noun('mixture', {ink, modifier:'predicted'})` rend «green predicted mixture» ; ordre attendu «predicted green mixture». Proposer un test de grammaire avec une palette non standard et deux adjectifs, sans modifier la grammaire ici. Le producteur propre évite cette construction : il annonce la couleur observée puis le lien à la prédiction dans une phrase indépendante.

Le raccord de `readPairedChannelsReturn` / `composePairedChannelsReturn` au canal Observed doit rester une intégration commune. Test proposé : mêmes références et facts → preuve structurée ; référence incorrecte / frame manquant → aucun remplissage ou mélange déclaré. Le texte hérité reste orange tant que la comparaison réelle des trois champs n’a pas été relue.

## Prochaine action exacte

Geler les blobs, inscrire le SHA dans REPRISE, rejouer TRCP depuis L1, comparer les 240 commandes et les 6 niveaux au reçu F. Ouvrir dans Playground **TRCP L1 A1–A2**, **L5 A142–A144**, **L6 A191–A193 et A239–A240**, dans cet ordre. À A143 contrôler la recette antérieure, les vrais centres et couleurs de palette, l’ouverture, les 5 autres sorties et la cellule suivante. À A240 ouvrir le frame cité et les 7 sorties. Valider Why, Check et Observed séparément avant toute note limitée à ces actions.
