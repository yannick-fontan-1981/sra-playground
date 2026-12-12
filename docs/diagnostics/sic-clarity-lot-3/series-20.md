# Série 20 · SS01 et SS05

La série porte sur les explications anglaises produites au moment de la décision et du retour. Chaque geste a été comparé à la formulation héritée et au candidat de série 19. Les commandes, l’ordre de sélection, l’apprentissage et les budgets sont inchangés.

## Bilan des admissions

La lecture des 837 gestes évalue les formulations composées sur l’ensemble de chaque parcours. La couleur résulte de la comparaison indépendante avec l’hérité. Les [décisions](series-20-review.json) conservent les 1 336 champs déjà admis. Les [détails par niveau](series-20-fields.json) et la [couverture](series-20-coverage.json) distinguent le nombre de remplacements des cinq axes à poids égal. Sur le panel fixe de série 19, SS01 passe de 91 à 100 sur 100 et SS05 de 50 à 57 sur 57.

| Jeu | Note sur 5 | Why blancs | Check blancs | Observed blancs | Blancs avant → après | Orange avant → après |
|---|---:|---:|---:|---:|---:|---:|
| SS01 | 4,0 → 4,3 | 337 | 379 | 312 | 710 (53,3 %) → 1 028 (77,2 %) | 622 (46,7 %) → 304 (22,8 %) |
| SS05 | 3,9 → 4,3 | 229 | 388 | 228 | 626 (53,1 %) → 845 (71,7 %) | 553 (46,9 %) → 334 (28,3 %) |

## Qualité du parcours complet

| Jeu | Moments actuels | Panel fixe de série 19 | Clarté | Fidélité | Enchaînement | Preuves | Couverture | Moyenne sur 5 |
|---|---:|---:|---:|---:|---:|---:|---:|
| SS01 | 97/97 | 91 → 100 sur 100 | 4,1 | 4,3 | 4,1 | 4,2 | 5,0 | **4,3** |
| SS05 | 68/68 | 50 → 57 sur 57 | 4,0 | 4,3 | 3,9 | 4,3 | 5,0 | **4,3** |

Chaque axe compte pour un cinquième. Le [barème commun](../sic-choice-rationale-109/explainability-rubric.md) s’applique aux 444 et 393 gestes, y compris les candidats laissés orange. Les quatre premiers axes sont éditoriaux. Le cinquième mesure la proportion des moments décisifs qui présentent trois champs, des faits et une preuve antérieure liée. Le choix des moments peut évoluer avec les explications. Le second décompte reprend exactement le panel précédent. Les deux panels atteignent une couverture complète. Cette mesure ne certifie ni la qualité de chaque phrase ni son admission.

## Comparaison avec l’hérité

| Jeu | Champ | Présents | Textes révisés | Blancs avant | Ajouts | Blancs après | Orange |
|---|---|---:|---:|---:|---:|---:|---:|
| SS01 | Why | 444/444 | 163 | 223 | 114 | 337 | 107 |
| SS01 | Check | 444/444 | 26 | 353 | 26 | 379 | 65 |
| SS01 | Observed | 444/444 | 239 | 134 | 178 | 312 | 132 |
| SS05 | Why | 393/393 | 176 | 129 | 100 | 229 | 164 |
| SS05 | Check | 393/393 | 34 | 358 | 30 | 388 | 5 |
| SS05 | Observed | 393/393 | 241 | 139 | 89 | 228 | 165 |

| Jeu | Mots des Why | Why de plus de 45 mots | Mots des Check | Mots des Observed | Observed débutant par un nombre de pixels |
|---|---:|---:|---:|---:|---:|
| SS01 | 20 015 → 16 189 | 156 → 38 | 9 539 → 10 066 | 5 430 → 9 849 | 199 → 29 |
| SS05 | 14 770 → 14 753 | 103 → 104 | 11 732 → 12 736 | 7 456 → 10 262 | 106 → 0 |

Le décompte sépare les mots aux espaces et ne compte aucun mot pour une absence. Les Observed remplacent souvent trois mots par une position mesurée et une condition de poursuite. La longueur du texte et le nombre de blancs ne déterminent aucune note. Le registre de revue conserve les deux textes, la décision et les empreintes pour chaque champ. Un champ reste orange si le texte est moins utile, perd une réserve ou une position importante, ou ne peut pas être rattaché à une preuve complète.

### SS01 · Du geste à la décision

- **Sélection à A23.** Le trajet projeté vers la marque de la ligne 5, colonne 17 part de l’autre pièce. Le clic déplace un seul accent entre deux formes équivalentes, malgré des fonds différents. Le retour localise ce déplacement entre les cases (8, 15) et (11, 5). Le geste directionnel suivant teste le contrôle effectif. Les coordonnées de case dans cette revue sont données en ligne puis colonne.
- **Approche à A45–48 et A61–65.** L’objet occupe déjà la position requise. Il faut aligner la pièce avant de tester Space. À A45, la commande Right déplace le centre de deux pixels. Trois pas restent avant l’essai. À A61, le centre attendu est le pixel (21,5 en abscisse et 34 en ordonnée), le centre observé est à 22 et 33,5 dans la même case. La pièce mobile reste à 21,5 et 27,5. Le transfert vers 39,5 et 28 reste une prédiction. Le calcul des rangs, les témoins et le départage des ex æquo restent dans les faits.
- **Appuis à A143 et A341.** Le contrôle sépare la case libérée, où la pièce doit entrer, de la case visée par l’objet. Le motif qui apparaît laisse l’appui à vérifier. L’hérité explique mieux la disparition de la forme initiale. Son Observed reste affiché.
- **Comparaison à A198–212.** À A198, Down fait passer de (13, 7) à (14, 7). Cette mesure complète les directions disponibles. À A199, le trajet classé premier vise (12, 8), mais le premier Up ne doit atteindre que (13, 7). Un autre déplacement reste nécessaire. À A204, le pas suivant et la destination coïncident en (11, 8). Les Why qui donnent deux scores sans expliquer leur calcul restent orange. À A199, l’hérité permet de retrouver 6 + 4 × 5 − 4 = 22 contre 24.
- **Relais à A425 et A433.** À A425, la forme marquée demeure en (8, 14) et la voisine en (9, 16). L’objet en (9, 8) disparaît, un motif de même couleur apparaît en (15, 14), sa forme diffère. On ignore encore si la case permet l’arrivée. Le retour hérité reste préférable pour ce doute. À A433, la forme et son accent quittent (9, 8) pour (15, 14). L’autre pièce demeure en (9, 16) pendant les cinq images. Seul A434 change la sélection. Le point de départ du prochain déplacement dépend de ce clic.

### SS01 · Préparer le contact et déplacer l’objet

Les deux critères couvrent 284 gestes. Les 137 comptages initiaux y ont disparu. Pour les marches, la couleur et la silhouette apprises sont comparées dans les cases de départ et d’arrivée. Deux pièces de même couleur peuvent se toucher et former une seule région à l’échelle du plateau. La lecture par case permet alors de contrôler séparément la pièce mobile et sa voisine. Le contrôle A367 refuse toujours une altération de l’objet dans une marche annoncée comme confirmée.

- **Why.** À A70, la case immédiatement visée est en ligne 14, colonne 10. Le plan demande ensuite la case 15, 8 pour pousser l’objet de 14, 8 à 13, 8. À A122, l’hérité anticipait une poussée alors que la prochaine interaction est un transfert. Le candidat situe la position requise et l’arrivée à tester. Lorsque l’hérité relie déjà le chemin à la marque finale, comme à A183, la perte de ce repère justifie l’orange. Les seuls rappels de dégagement et les Why d’échange trop abstraits restent également en réserve.
- **Check.** Les contrôles précédents sont conservés. À A406, « no other piece moves » ne désigne pas la voisine qu’il faut surveiller. Le Check reste orange même si le retour traite les deux pièces.
- **Observed.** A73 établit la position de poussée. A74 montre l’objet arrivé en 13, 8, la pièce entrée dans la case libérée et la prochaine poussée à tester vers 12, 8. À A119, le motif de l’objet a changé avant le contact. À A318, un seul pixel orange apparaît en 7, 11. Il faut retrouver la silhouette avant de prolonger la route. De A426 à A432, la marque se déplace avec la pièce contrôlée et la voisine reste en 9, 16. La position en 9, 8 autorise le test vers 15, 14. Les observations génériques qui demandent de revérifier sans localiser l’écart restent orange, en particulier à A91 et A222 où l’hérité précise le changement extérieur au trajet.

Chaque invitation à tester immédiatement une poussée ou un transfert a été rapprochée de la commande suivante dans les reçus de série 19. Le texte est construit avec le plan déjà engagé et le retour du geste courant. La commande ultérieure sert uniquement à la revue.


**Notes de SS01.** La clarté atteint 4,1 grâce au recul des Why de plus de 45 mots, avec encore des coordonnées en demi-pixels et des comparaisons de coût trop brèves. La fidélité atteint 4,3 grâce à la distinction entre déplacement de l’objet, transfert du contrôle et possibilité d’appui. L’enchaînement atteint 4,1 car les positions de poussée et les approches avant Space conduisent à un test explicite. Les 29 retours chiffrés freinent encore la lecture. Les preuves obtiennent 4,2. Les deux images de la scène et la continuité attestent les trajectoires. À 31 gestes, le résumé ne contient pas de bloc de preuve visuelle exploitable par le registre. Aucun des 93 champs concernés ne passe en blanc.

### SS05 · Lecture des 393 gestes

**Why.** À A4, la case immédiate est distincte du point où une autre direction pourra être mesurée hors de portée de la pièce posée. De A153 à A229, le calcul cherche à porter une pièce sur la marque de la ligne 10, colonne 12. L’hérité donne la sortie pour destination et redémarre son compte à chaque préfixe. Le candidat donne la longueur de la recherche complète au départ, puis distingue les déplacements de la pièce entourée seule, la mise à portée et le transport. À A154, la pièce à porter doit rester hors du contour. À A168, le contour peut l’atteindre. À A169, la commande peut la déplacer. À A230, Right teste l’ouverture du passage en ligne 12, colonne 14. À A231, la recherche vers la sortie réussit en neuf commandes. L’étiquette historique de contact décrit mal cette phase. Le plan préserve l’occupation jusqu’à A238 et autorise le départ de la pièce au dernier geste. À A253, Space réutilise une réflexion mesurée. À A277, les deux pièces peuvent changer de case.

**Check.** Les contrôles de A4–6, A8 et A11–17 situent la marque tenue et la seconde pièce. À A18 s’ajoute la recherche d’un appui ou d’un passage. À A230, A239 et A253, on sait où rechercher les deux pièces et distinguer ouverture, achèvement ou réflexion. À A297–298, le contrôle vérifie que la marque reste libre avant l’essai. Quatre nouveaux contrôles de réflexion restent orange à A261, A286, A288 et A294. Ils citent deux fois la même case pour l’occupation et l’immobilité. Le Why de A297–298 reste orange car l’hérité précise mieux que le compte inclut le geste courant.

**Observed.** À A18, le nouvel appui et la case où l’on ne retrouve plus la pièce sont distingués. A153 montre le passage refermé, A230 son ouverture sous la nouvelle occupation. À A244, la pièce entourée reste en place pendant que l’autre change de case. À A297 puis A298, il reste deux gestes puis un avant le test. A330 distingue la position projetée en ligne 9, colonne 11 et la position retrouvée en colonne 12. La marque en ligne 11, colonne 10 est occupée et le passage en ligne 15, colonne 7 s’ouvre. Pour la suite, il faut repartir de la position mesurée. L’ouverture ne prouve pas que les trois occupations projetées étaient nécessaires. À A391, le motif manque à son ancienne place, son devenir reste inconnu.

**Notes éditoriales.** Clarté 4,0. Les cases à observer remplacent les comptes bruts, mais certains contrôles répètent la même position. Fidélité 4,3. Les buts de recherche et les retours partiels sont mieux distingués. Le Why de A270 et A296 omet la sortie et reste orange. Enchaînement 3,9. La longue préparation de A230 devient lisible, mais un décompte n’explique pas chaque détour. Preuves 4,3. Les positions, les marques tenues et les changements de passage reposent sur les deux images et le reçu. Le détail intermédiaire n’est établi que lorsque les images de l’animation le permettent. Les retours qui reformulent l’hérité sans gain ou perdent l’état des autres marques restent orange.


À l’approche d’un passage, les coordonnées de toutes les marques à tenir restent dans le Check. Si toutes les marques initialement occupées sont retrouvées aux mêmes emplacements, l’Observed peut les compter ensemble. Les nouvelles occupations et les ouvertures gardent leurs coordonnées. La comparaison des deux images ne permet pas de conclure à une occupation continue pendant toute l’animation.

## Preuves et reproductibilité

- SS01 garde ses huit niveaux depuis L1 en 36, 32, 42, 79, 61, 116, 37, 41 gestes, soit 444 au total.
- SS05 garde ses huit niveaux depuis L1 en 36, 65, 51, 87, 31, 26, 59, 38 gestes, soit 393 au total.

La référence est l’artefact 16473821294 de la série 19. Le SHA-256 vérifié avant tout rejeu vaut `ac6ff09ab76d2f9de47d5f4b88b01a6ec32fba9a7e5408a9223a08fd0bb771ec`. Le [premier rejeu de série 20](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48690750190) a établi les parcours et révélé les listes répétées. La revue définitive repose sur le rejeu [48692480451](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48692480451), source `e3ba159b0f7015716c4137648b4fe6d58c064bbd`, archive SHA-256 `7197582acd9e313c196e22a0cb92ac98f472173088f6c1ec4c7d23deb1efdecf`. Les seconds textes ne modifient pas les scènes avant et après. Les entrées du registre sont liées aux preuves par les références et les empreintes exactes des candidats. Les offsets du rapport désignent les journaux de cette archive.

SS01 conserve 565 signatures sans modification et en renouvelle 145. Les 710 textes historiques restent identiques. SS05 conserve 117 signatures sans modification et en renouvelle 509. Sur les 626 champs historiques, 27 textes changent. Les décisions renouvelées ont été relues contre l’hérité. Les tests négatifs retirent une preuve puis exigent le refus de la signature. Ils couvrent 2 418 champs signables. Le contrôle compare aussi les champs orange, sans leur attribuer de signature d’affichage. Dans le JSON, `19` identifie une admission inchangée, `renewed` une admission réexaminée, `reserve` une proposition sans gain suffisant et `unbound` une preuve insuffisante.

Les deux premiers essais locaux de SS01 ont été interrompus à A178 et A353 par manque de mémoire. Le contrôle complémentaire local des deux jeux a ensuite été exécuté avec une limite de tas de 1 250 Mio, sans changement des plafonds par niveau. Les deux rejeux de revue et le contrôle strict ont été exécutés sur GitHub Actions. Le registre historique FT09, SPOR, ESCT et les reprises a conservé ses 957 décisions et le même registre navigateur après actualisation des trois empreintes de source sur `4beda3a6`.

## Contrôle strict et synchronisation

Dernier code vérifié `215cb2d2278c97b539ae341c3d94620ef0a96b88`, [run 48693735847](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48693735847), [artefact 16479487415](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48693735847/artifacts/16479487415), SHA-256 `975f79eef61bf6bf89e3ccdb8206a8f50f5943fd44b4ddad4381682dbd5e4956`.

Après la revue, la synchronisation sur `codex/sic-clarity-lot-3` a confirmé que `origin/main` à `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` était déjà ancêtre du lot. Aucun changement sur main ni publication du site.

- Le [rejeu strict](series-20-validation.json) depuis L1 reproduit les traces, les plafonds et les décisions. SS01 conserve 36, 32, 42, 79, 61, 116, 37 et 41 gestes. SS05 conserve 36, 65, 51, 87, 31, 26, 59 et 38 gestes. Les 837 entrées retrouvent les textes hérités et candidats, les signatures et les liens de preuve du rejeu éditorial.
- À la séquence 279 du niveau 6 de SS01, SIC réinitialise le plateau après une poussée qui empêche de poursuivre le transport. Cette opération de reprise est conservée. L’audit natif la classe encore `criterion_semantics_not_reviewed`. Elle s’ajoute aux 444 gestes de SS01 et reste hors des 2 511 champs évalués. SS05 ne demande ni reset ni undo.
- TypeScript et les 223 tests ciblés réussissent. Les 1 873 correspondances exactes comprennent 537 ajouts. Les 2 418 contrôles négatifs confirment le refus d’une signature sans sa preuve. Les 31 autres gestes de SS01 gardent leurs 93 champs orange.
- Chromium sur GitHub vérifie 135 décisions, 405 champs dont 303 blancs et 102 orange, 400 images et 1 110 liens, sans erreur. Le navigateur local complémentaire a planté avant la fin. Les résultats visuels proviennent du contrôle GitHub. Les couleurs de l’échantillon ne servent pas au calcul des pourcentages des parcours.
- La [continuité SIC](series-20-continuity.json) couvre les 26 lots et 175 niveaux protégés. Les deux campagnes complémentaires de SS08 et SS09 terminent chacune huit niveaux. Les 28 archives ont été vérifiées par SHA-256. La vérification locale `npm run test:sic-continuity` sur les 26 lots a également réussi.

Les deux rejeux ciblés du contrôle strict s’enchaînent sur un seul worker en 226,049 s, dont 154,265 s pour SS01 et 71,783 s pour SS05. Du démarrage de la demande à la fin du dernier contrôle enregistré, le run dure 27 min 03 s. Le pic observé est de neuf lots de rejeu simultanés. Les 27 étapes de continuité horodatées cumulent 49 min 37 s. Avec les deux rejeux ciblés, le cumul mesuré atteint au moins 53 min 23 s. La durée du lot `native-sources` manque dans les journaux accessibles. Son manifeste et les reçus AR25 et HANO ont été vérifiés.

## Points ouverts

Sur SS01, examiner la différence observée après Up à A13 puis les entrées A4–7, A193–197, les marches A42–44 et A57–60 et les retours de Space A49 et A66. Sur SS05, distinguer l’immobilité d’une pièce et le maintien d’une marque sans redonner la même case aux contrôles A261, A286, A288 et A294. Relire les détours de A153–229 et les longues vérifications à plusieurs objets en conservant les emplacements utiles.
