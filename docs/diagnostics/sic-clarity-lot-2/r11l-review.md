# Lot 2 — R11L : revue chronologique complète

## Reprise

- Branche : `codex/sic-clarity-lot-2`.
- Source des 97 textes et du parcours relus : **`5c4e65977e91c78c68fa8b3ecca7304e4fb63659`**.
- Rejeu depuis L1 : [run 48465920834](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48465920834), job `148877796639`, artefact `16364047274`.
- Résultat vérifié : **6 niveaux, 97 actions, aucun reset/undo**, répartis **3, 12, 20, 17, 19, 26**. Les commandes, niveaux et préfixes sont identiques à F.
- Revue : **Why, Check et chaque candidat Observed des 97 actions lus dans l’ordre**. Les preuves recadrées A1/A2/A3/A42/A43/A44/A52/A53/A97 ont été inspectées. Ce n’est pas une inspection de tous les plateaux complets ni d’une session live du Playground.
- Note sur ce seul périmètre : **3,2/5**, provisoire pour les preuves visuelles. La note historique F, les notes des autres jeux et le registre d’admission restent inchangés.
- Correctif de cadrage ultérieur : producteurs sur `69ece9b7`. Son premier CI a passé le typecheck et échoué sur une hypothèse de test A2. Le test réutilise désormais le layout appris à A1, comme le parcours natif ; **9/9 tests locaux passent**. Cette correction et son futur rejeu ne sont pas crédités à la note sur 5c4e6597.
- Prochaine action exacte : rejouer R11L depuis L1 avec les budgets de référence après correction du test ; comparer A1/A2/A43/A44/A53 aux anciens recadrages, contrôler les 97 commandes et les six préfixes, puis conserver les témoins A3/A42/A52/A97 et la réserve sur le centre final de A52.

Le [JSON des 97 revues](r11l-actions-5c4e6597.json) est le relevé complet : textes composés/hérités, verdicts séparés, raisons, faits, empreintes, références antérieures et preuves. Les hashes de `proof` désignent les **plateaux publics complets** ; ceux de `proofMetadata` désignent les **preuves recadrées**. Sur une fin de niveau, le plateau public après peut déjà appartenir au niveau suivant : il ne prouve pas le centre final du niveau précédent.

## Reçus existants et validation

Le point de départ est `main` après PR #318, `966661d1a2537918c5bb9be20f980efafdabd2ef`. Les sources exactes ont été relues ; le vieux checkout avec modifications non committées n’a pas servi de base.

Le [reçu F R11L](../sic-choice-rationale-109/candidate-f-native-receipts/R11L.json), source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, annonçait déjà 6 niveaux et 97 actions. Les 97 anciennes formulations ont été lues chronologiquement avant le rejeu. La note F **0,4/5**, fondée sur A1 et A97 seulement, reste historique.

Sur 5c4e6597, tests ciblés et typecheck passent. Le rejeu a **0 raison dynamique manquante, 0 choix invalide, 0 preuve future, étrangère ou introuvable**. Un contrôle des 97 lignes a vérifié l’égalité des faits exportés avec les faits du producteur, leurs hashes, les hashes des plateaux publics, les références connues avant commande et tous les calculs de moyenne entière. Aucune différence. La comparaison indépendante des commandes/niveaux ordonnés avec F confirme l’identité du parcours. Ces contrôles établissent la fidélité mécanique, pas la qualité de l’anglais.

## Corrections propres aux producteurs

`choice-linked-marker-rationale.ts` compose avant la commande les faits réellement retenus par `linked-midpoint.ts` et `linked-group-route.ts`. Aucun numéro de jeu, niveau ou parcours fixe n’entre dans le choix.

La sélection actuelle est distinguée du déplacement suivant. Marqueur choisi, centre courant, centre projeté, source/destination, reste de route et autres groupes préservés sont conservés. Une sélection n’annonce ni déplacement de pièce ni acquisition de couleur sur le même clic.

Les sources de couleurs servent maintenant un objectif explicite : la couleur disponible est aussi requise par le motif de destination. Check sépare position attendue, couleurs reçues, couleurs déjà acquises et contacts antérieurs.

Le refus A42 explique A43/A44 via `lastRejected`. Cette mémoire d’explication conserve la référence du retour et l’exclusion que la recherche utilisait déjà. Elle survit à la sélection, puis disparaît après un mouvement réussi. Aucun changement de recherche, de commande ou de règle d’apprentissage.

## Verdicts séparés

| Champ | Proposition en blanc pour les seules actions relues | Orange à conserver | Limite |
| --- | ---: | ---: | --- |
| Why | 41 | 56 | Les sélections de groupes explicitent le clic courant sans perdre leurs détails hérités. Les mouvements perdent la relation milieu/moyenne. |
| Check | 85 | 12 | Sélections, positions et contacts sont localisés ; A1/A3 perdent le milieu, les 10 acquisitions perdent la disposition par quarts. |
| Observed | 0 | 97 | Chaque candidat générique perd un effet physique utile conservé par l’hérité. |

Ces propositions sont **par action**, sans qualification globale du critère et sans modification du registre. Les Why des sélections s’inscrivent dans la continuité avec le mécanisme encore expliqué par les Why hérités des mouvements ; ils ne rendent pas tout le jeu autoexplicatif. Aucune action n’a ses trois champs admis par cette revue.

**Méthode Observed :** le runner exporte les alternatives de `resultClauses`. Le Playground en choisit une via `findingPresentation` ; il ne les concatène pas. Des entrées répétées dans l’export ne prouvent donc aucun défaut de duplication du rendu. Cette revue pénalise uniquement la perte de contenu de chaque candidat.

## Moments décisifs et avant/après

### L1 A1–A3 : hypothèse, sélection, alignement

**A1 hérité :** “The central piece is already halfway between the markers. Moving one marker tests whether their positions control it.”

**A1 composé :** “Check whether the movement of the active mark at pixel (8, 37) affects the position of the central piece at pixel (18, 48).” La suite prédit (36,38) si le marqueur va en (45,16).

Les lieux et l’incertitude sont corrects, mais le fait initial **à mi-chemin** a disparu. C’est le premier lien à deviner : pourquoi ce marqueur et cette destination produiraient-ils ce centre ? `rule=floor_mean_of_two_marker_positions` et les deux positions sont retenus ; le vocabulaire partagé ne nomme pas encore le milieu. Why et Check restent orange.

A2 sélectionne (28,60), plus éloigné de la cible (40,22), sans déplacement. Son Check localise les trois positions fixes et est proposé. Son Why perd le lien hérité entre le choix du marqueur éloigné et le rapprochement du milieu : orange.

A3 cite bien le retour acquis à A1 ; le centre prédit (40,22) atteint la cible. Why et Check doivent encore nommer le milieu. “SIC completed level 1.” ne remplace pas l’observation physique de l’animation de victoire.

### L2 A4 → A5 : pourquoi sélectionner maintenant ?

**Why hérité A4 :** “SIC chose the marker at column 55, row 49 because moving it to column 52, row 15 projects the piece at column 49, row 25.”

**Why composé A4 :** “Select the mark at pixel (55, 49) to prepare the next movement of the purple piece at pixel (50, 42). The pieces stay in place during this selection.” Il garde le centre futur (49,25), deux mouvements restants vers (58,19), le dégagement et l’autre groupe.

**Check composé A4 :** “Check whether the mark at pixel (55, 49) becomes active and the pieces stay in place.”

Les faits `selecting=true`, `anchor=[54,48]`, `move=[51,14]`, `nextCenter=[48,24]`, `remaining=2` sont liés à l’observation préalable. Why et Check sont proposés séparément. A5 est le déplacement ; son Why perd encore la moyenne, et son Observed doit nommer la position réellement atteinte.

### L4 A42 → A43 → A44 : changer de route après le refus

A42 est l’unique contradiction explicite : le motif attendu manque au centre (33,56). Le placement du marqueur est exclu.

**Why hérité A43 :** présente le marqueur (47,53), son futur déplacement vers (4,51), le centre (25,44) et le mouvement restant, sans rappeler le refus.

**Why composé A43 :** “Action 42 did not confirm the predicted placement at pixel (33, 56). The new route excludes the refused placement at pixel (20, 59). Select the mark at pixel (47, 53) to prepare the next movement…”

Le lien vient du retour qui a effectivement ajouté l’exclusion utilisée par la recherche : `lastRejected.observationRef`, `anchor=[46,36]`, `destination=[19,58]`, `prediction=[32,55]`, `mismatch=piece_colors`. Cette référence est connue avant A43. Why et Check A43 sont proposés. Why A44 reste orange faute de moyenne.

Observed A42 reste orange : “The return contradicted the prediction after Click.” ne dit ni quel motif manque, ni quel placement est rejeté, ni pourquoi SIC recommence autrement.

### L4 A52 : fin avant alignement des centres

La route attend (49,13), encore à un mouvement du centre cible (51,13). L’animation montre **9 marques de destination modifiées** et **2 contacts antérieurs conservés**. L’empreinte projetée recouvre **4 marques**, ce qui rend un contact précoce possible. **Le centre final reste non vérifié.**

Why perd la moyenne. Check demande le centre projeté et les deux contacts : c’est une attente formulée avant action, pas une affirmation rétrospective. Il est proposé.

L’Observed “SIC completed level 4.” perd la fin anticipée et sa limite : orange. Le plateau public après appartient au niveau 5 ; il ne peut prouver la position finale de L4.

### L5/L6 : les sources de couleur servent le motif final

**Why hérité A53 :** “That puts the piece on the next source of color at column 34, row 20.”

**Why composé A53 :** “The source of the color at pixel (34, 20) has red. The pattern of the marked destination at pixel (14, 29) requires red.”

Le lien source → couleur requise → destination est désormais explicite, à partir des quarts retenus avant le clic.

**Check hérité A56 :** “Check whether the central piece takes on the expected colors and keeps its other colors.”

**Check composé A56 :** localise (15,41), demande que le motif “includes blue” et que la pièce “keeps red”. Faits : `pickupQuarters=[9,0,9,0]`, `beforeQuarters=[0,8,0,8]`.

L’amélioration est utile mais la position des couleurs manque. Une permutation des quarts peut préserver l’ensemble bleu/rouge tout en étant rejetée par le validateur. Les **10 Check d’acquisition** A53/A56/A61/A66/A73/A74/A77/A84/A87/A92 restent orange. A77 et A92 conservent plusieurs couleurs acquises ; leur simple présence ne restitue pas le contrôle du motif.

Why des mouvements reste orange faute de moyenne. Les Why des sélections intermédiaires conservent leur proposition distincte. Tous les Observed restent orange : ils ne nomment pas les couleurs réellement ajoutées et préservées.

### L6 A96 → A97 : dernière sélection puis contact

A96 sélectionne (36,59) pour préparer le mouvement vers (49,26), projetant la pièce en (52,13). Why et Check distinguent les deux clics et sont proposés.

A97 demande le centre (52,13), le changement des marques et la conservation du contact (12,56). Check est proposé. Why doit retrouver la moyenne. Observed officiel ne remplace pas la réaction de la dernière cible et la conservation des contacts décrites par l’hérité.

## Preuves recadrées et correction suivante

La [planche des neuf preuves inspectées](r11l-proof-crops-5c4e6597.png) montre des recadrages, pas les plateaux complets.

- A1/A53 : ancien site du corps en 5 × 5 ; après, la pièce est hors crop et le panneau paraît vide.
- A2/A43 : corps immobile visible, mais marqueur sélectionné absent du crop.
- A44 : ancien site occupé surtout par un câble ; nouvelle pièce absente du crop.
- A3/A52/A97 : animation de fin plus large et utile.
- A42 : comparaison du refus et des lieux testés utile.

Sur la source exacte, le fallback de `resolution-summary.ts` prend le premier sprite avec un retour. `boardFocus` sert séparément le plateau de décision ; changer ses seuls libellés ne corrige pas le retour.

La correction propre à R11L fournit donc une `resolutionAnimation` depuis les deux producteurs, couvrant marqueurs, pièce avant/après, cible, source de couleur et autres pièces/contacts. Elle choisit une animation correspondant aux régions acquises, ou les plateaux stabilisés lorsqu’il n’y a aucune animation. Les preuves spécifiques de refus et de fin sont conservées. Grammaire et rendu commun ne sont pas modifiés.

Les régressions utilisent les vrais retours A1/A2 de 5c4e6597 et une acquisition partielle avec conservation des couleurs. A2 réutilise le layout appris à l’entrée L1 ; la reconnaissance initiale n’est pas relancée après le déplacement A1. Les **9 tests** passent sur un répertoire isolé contenant le main exact et les fichiers R11L de 69ece9b7 avec ce test corrigé. Le journal local est `/tmp/sic-r11l-review/proof-tests-local.log`. Un rejeu natif du correctif reste nécessaire.

## Note limitée au périmètre relu

Le [barème](../sic-choice-rationale-109/explainability-rubric.md) donne le même poids aux cinq axes. Les textes hérités servent de comparateurs sans donner de points aux candidats.

| Axe | /5 | Justification |
| --- | ---: | --- |
| Clarté | 2,5 | Sélections, positions, route et couleurs identifiées ; milieu/moyenne absent, textes lourds et résultats génériques. |
| Fidélité | 3,5 | Faits, calculs et références corrects ; pertes du mécanisme, des quarts et de la portée du résultat A52. |
| Enchaînement | 2,5 | Sélection/mouvement et révision après A42 explicites ; retours physiques encore absents des candidats. |
| Preuves | 2,5 | Ancrages solides et témoins de fin/refus utiles ; anciens crops souvent incomplets, neuf paires seulement inspectées. |
| Couverture décisive | 5,0 | **36/36** moments avec triplet candidat, faits source et preuve préalable. Présence distincte de qualification. |
| **Total** | **3,2** | `(2,5 + 3,5 + 2,5 + 2,5 + 5,0) / 5` |

La sélection canonique trouve **29 variantes** ; avec les frontières des six niveaux et A42 contradictoire, après déduplication par action, elle retient **36 moments**. Le JSON donne tous leurs motifs. L’Observed est présent à chaque moment sans être assez précis pour l’admission. Cette note ne crédite ni le correctif de cadrage ultérieur ni les autres jeux.

## Cas pour l’intégration commune

| Cas | Lacune et faits | Test proposé |
| --- | --- | --- |
| C01 — milieu/moyenne | `rule`, positions des marqueurs, centre, `coupling/confirmedAt` ; vocabulaire commun absent. | Deux puis trois marqueurs ; conserver hypothèse avant mesure et réutilisation après acquisition ; varier les positions, vérifier moyenne entière, refuser preuve future. |
| C02 — Observed physique | Sélection, mouvement, refus, couleurs, contacts, animation réellement acquis. | Évaluer chaque alternative comme le panneau réel. A42 nomme le refus ; A52 conserve fin anticipée et centre final non vérifié ; aucune preuve du niveau suivant pour conclure le précédent. |
| C03 — quarts du motif | `pickupQuarters` et `beforeQuarters` conservent les positions perdues par “includes”. | Permuter les quarts à couleurs identiques ; le Check doit exprimer la contrainte que le validateur rejette. Inclure une source partielle et conservation des quarts acquis. |

## Actions à ouvrir dans Playground

Choisir **R11L**, moteur **SIC**, avec le SHA du rejeu voulu. Ouvrir les détails de l’action globale ; équivalents si l’interface numérote par niveau :

| Objet | Global | Niveau / action locale |
| --- | --- | --- |
| Premier lien à expliquer | A1 | L1 / 1 |
| Sélection puis alignement | A2, A3 | L1 / 2, 3 |
| Sélection puis mouvement de groupe | A4, A5 | L2 / 1, 2 |
| Refus et nouvelle route | A42, A43, A44 | L4 / 7, 8, 9 |
| Fin avant alignement | A52 | L4 / 17 |
| Rouge, puis bleu avec rouge conservé | A53, A56 | L5 / 1, 4 |
| Plusieurs couleurs conservées | A74, A77, A92 | L6 / 3, 6, 21 |
| Dernière sélection et cible | A96, A97 | L6 / 25, 26 |

Comparer Why, Check et Observed séparément, avec la preuve du même geste. Le journal natif complet demeure dans l’artefact CI.
