# SS02 — reprise série 06 du lot 4

## Résultat et SHA

Revue historique F sur `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, comparée aux producteurs de la branche au SHA `822f7bb72ed008baf0704e9d6761283b1546147c`. Les six fichiers source comparés sont identiques. Aucun producteur commun modifié, aucune nouvelle exécution présentée comme un rejeu.

Le reçu natif F, déjà exécuté depuis L1, termine **8/8 niveaux, 546 actions, sans récupération**. Empreinte du parcours : `4ca6afa2bf4a61965ddf27a6dbf7f8d5e37d27c8d110458617d3a812b77ce855`.

**112 actions / 336 champs relus dans l’ordre**, avec comparaison ancien/composé indépendante pour Why, Check et Observed. Seul L1 est entièrement relu. Les autres plages sont des séquences sélectionnées ; elles ne valent pas audit complet de L5 ou L8.

| Niveau | Actions globales | Actions dans le niveau | Chaîne relue |
|---|---|---|---|
| L1 | 1–40 | 1–40 | Exploration, essai de suivi, contacts, placement des deux contrôles, sortie |
| L5 | 187–194 | 1–8 | Première recherche échouée puis route utilisant des appuis |
| L5 | 217–252 | 31–66 | Nouvel appui, contrôle tenu, approche de 25 mouvements, poussée suivante |
| L8 | 519–546 | 57–84 | Dernier appui, dernier contrôle, ouverture, marche finale |

Les actions 41–186, 195–216 et 253–518 ne sont pas relues éditorialement. Les 44 lignes natives utilisées comme preuve sont vérifiées à leur offset et par SHA256 dans l’archive F. Quatorze triptyques avant/première image/retour stabilisé sont inspectés : A8, A15, A21, A23, A24, A30, A40, A223, A226, A227, A243, A521, A525, A546.

## Jugements séparés

| Champ | Texte composé présent | Éligible au blanc dans cette revue | Héritage conservé en orange |
|---|---:|---:|---:|
| Why | 112/112 | 0 | 112 |
| Check | 5/112 | 0 | 112 |
| Observed | 112/112 | 0 | 112 |

Aucune admission de rendu modifiée. Les onze Why de préparation de position ajoutent des faits utiles (pièce, case d’arrivée, position nécessaire, nombre de marques encore libres), mais le lien explicite « cette marche prépare cette poussée » devient implicite. Ils restent orange dans cette revue stricte ; les améliorations factuelles sont conservées dans les cas proposés pour l’intégration.

**Note : 2,2/5, limitée à ces 112 actions.** Axes : clarté 2,5 ; fidélité 2,5 ; continuité 2 ; utilité des preuves 3 ; présence aux moments décisifs 0,9. Ce dernier axe vaut `5 × 3/17`, arrondi : les moments complets dans le périmètre sont A1, A3, A5. Les 17 moments relus sont A1, A3, A5, A6, A8, A9, A13, A15, A20, A23, A34, A40, A187, A190, A192, A227, A546. La mesure historique intégrale `3/34` et la note historique 2,1 sur A1/A16/A546 restent distinctes. La présence d’un triplet n’est pas une admission de qualité.

## Avant/après et faits réellement utilisés

### A227 → A243 → A252 : la future poussée disparaît du récit

**Ancien à A227 :** “The planned push uses the measured direction. The controlled piece needs 25 more moves to reach the side opposite the displacement. The preceding return matched, so SIC can continue the projected route.”

**Composé F à A227 :** “The earlier return matched the prediction. The current arrangement has the projected route to the matching destination at pixel (39, 36). The next movement does not require the displacement of the piece.”

Le pas de marche reste valide, mais le lecteur perd son rôle dans la préparation. La preuve native conserve une route de **86 pas**, `selection.firstPush=25`, et seulement **16 pas engagés**. `pushAccessChoice` cherche la future poussée dans `plan.steps[firstPush]`, donc ne la trouve pas. La route complète retenue `guidedRoute` contient pourtant la position de préparation native `(14,38)` au pas 24 puis une poussée Down de la pièce `(14,41)` vers `(14,44)` au pas 25. A243 annonce à nouveau une préparation, à neuf mouvements ; A252 effectue cette poussée.

**Test commun proposé :** préfixe de 16 pas avec première poussée au pas 25 ; conserver la preuve de cette poussée depuis la route réellement choisie, le décompte 25→10 puis 9→1 et les mêmes commandes. Ne pas relancer une recherche pour expliquer après coup le pas choisi.

### A13 → A15 → A19 : distinguer déplacement présent et position future

**Ancien à A13 :** “The measured push repositions the piece from row 10, column 10 to row 10, column 11 for a later placement on the marks.”

**Composé F à A13 :** “The current arrangement has 0 of 2 held marks. The later push requires the adjacent piece at pixel (33, 30) and the actor at pixel (30, 30). The next landing at pixel (36, 30) does not have the piece.”

Le composé décrit la pièce après le geste présent, sans nommer le déplacement qui l’y amène. `choice.facts.step.before/after` et `nextContact` séparent déjà les deux étapes. Les coordonnées sont deux descriptions du même plateau : l’ancien emploie des cellules, le composé des pixels affichés à partir de 1. Ce changement d’unité n’est pas un mouvement supplémentaire.

A15–18 donnent la pièce à `(39,27)`, l’arrivée libre à `(39,24)` et la position nécessaire de l’acteur à `(39,30)`. Les images montrent que l’acteur contourne les pièces pour atteindre cette position. L’intégration doit rattacher ces faits à **la marche actuelle**, puis à la poussée choisie ; « adjacent » doit décrire le contact futur et non la position actuelle de l’acteur.

### A223 → A224 et A521 → A522 : appui créé puis utilisé

**Ancien à A223 :** “Earlier trials showed that a pushed piece can change this surface into a square that supports movement. The chosen route uses that effect.”

**Composé F :** “The return of action 222 supported the prediction. The earlier contact formed the foothold on the water. The projected crossing requires the new foothold at pixel (33, 30).”

Le lieu projeté améliore le texte. Il faut encore nommer le geste actuel qui crée l’appui puis l’usage de cet appui à A224. A521/A522 répètent la chaîne à `(45,27)`. Le témoin historique de conversion et le soutien immédiat A222/A520 sont deux preuves différentes. Les références `conversion.ref` et `crossingRef` doivent rester typées ; on ne peut attribuer l’apprentissage à l’action précédente par commodité.

### A226 et A525 : ne pas confondre prédiction et ouverture observée

**Observed ancien à A525 :** “The movable piece came to rest on the pressure mark. The barrier opened.”

**Observed composé :** “28 pixels changed. The return supported the prediction after Up.”

Le retour et les images confirment la pièce au contrôle `(45,15)` et l’ouverture. A226 confirme une pièce au contrôle `(33,21)` mais n’enregistre pas la même ouverture. L’intégration doit restituer ce que chaque retour a réellement montré, indépendamment du Why qui prévoit de maintenir le passage libre pendant le départ de l’acteur.

### A8 et A546 : résultats décisifs perdus

A8 est un essai de suivi : le natif porte `matched=false`, `reason=following_object_unconfirmed`. L’objet reste à sa place tandis que l’acteur quitte la case voisine. Le composé ne conserve que dix pixels changés et une contradiction générale. Ce retour doit expliquer ce qui a été réfuté.

A546 termine la marche réelle vers la destination. L’ancien Observed précise que l’animation montre l’arrivée sur la case correspondant à une destination connue et que le jeu valide le niveau. “SIC completed level 8.” perd la preuve visuelle de cette arrivée. A40 conserve également une véritable image de réussite avant le plateau suivant ; elle ne doit pas être remplacée par une déduction depuis la seule transition.

## Intégration commune

Treize cas et leurs tests sont détaillés dans `SS02-common-cases.json.gz` : objectif et égalité des entrées ; séparation ; classement de contacts ; lien déplacement/préparation ; maintien de couverture ; sortie encore à tester ; préfixe et coût de route ; future poussée tronquée ; nouvel appui ; contrôle et barrière ; marche finale ; Check absents ; observations physiques perdues.

La revue ne modifie aucun de ces producteurs communs. Les exemples avant/après, faits, références exactes, localisateurs d’archive, résultats natifs et jugements par champ figurent dans `SS02-review.json.gz`. Les copies JSON complètes et images restent dans la remise d’artefacts.

## Prochaine action exacte et ouverture dans Playground

Pour l’intégration commune, commencer par le test du préfixe **A227→A243→A252**, puis restituer les Check natifs de ces pas et l’ouverture observée à A525. Rejouer SS02 depuis L1 seulement après modification de son producteur effectif, comparer commandes et préfixes au reçu F, puis refaire les jugements sur le nouveau SHA.

Dans Playground avec la trace F :

- **L1 A6–A9** : approche, départ, objet qui ne suit pas ; A13–A23 pour la préparation et le premier contrôle ; A34–A40 pour la sortie avec deux contrôles tenus.
- **L5 A31–A66** (globales A217–A252) : appui à **A37**, contrôle à **A40**, préparation masquée à **A41**, préparation réapparue à **A57**, poussée à **A66**.
- **L8 A57–A84** (globales A519–A546) : appui à **A59**, contrôle et ouverture à **A63**, début de la marche finale à **A64**, arrivée à **A84**.

La prochaine tâche du lot après cette sauvegarde est l’isolation et la correction des producteurs propres à SERI/SKBN, après comptage des appelants et des usages dans les 109 compacts F.

## Artefact natif

Archive `choice-rationale-lot-12-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, ID `16331696453`, 45 925 483 octets, SHA256 `b2104c2f104e25e0bc1984abe93a0c90ed76f30561c2df92ec86d07b00f541f5`. Les lignes viennent de `candidate.jsonl.audit.jsonl` ; leurs offsets, tailles et SHA256 sont retenus par action. Les six SHA de blobs source sont dans le JSON de revue.
