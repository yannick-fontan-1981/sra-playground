# C12 · Mesurer le temps dans le résumé ordinaire d’EVAS

## Résultat

[PR #341](https://github.com/yannick-fontan-1981/sra-playground/pull/341) sur `codex/sic-clarity-lot-1`. [Ouvrir EVAS depuis L1](https://sra-playground.yannick-fontan.chatgpt.site/?game=EVAS&runThrough=6#playground).

Candidat de production `29f0ecc3078ddf8d5fc2dddc1cb41de745a28bc1`. Tête qualifiée `9fd27bf75539b34b6dbcc46f05ec85aad390bcd4`. Six niveaux et 86 actions, avec respectivement 3, 4, 13, 16, 27 et 23 actions. Aucune modification de commande, budget, planification, condition de victoire, couleur ou seuil d’admission.

| Champ | Orange avant | Conversions | Réduction | Orange après | Composés après |
|---|---:|---:|---:|---:|---:|
| Why | 70 | 60 | 85,71 % | 10 | 76 |
| Check | 67 | 63 | 94,03 % | 4 | 82 |
| Observed | 81 | 56 | 69,14 % | 25 | 61 |
| Total | 218 | 179 | 82,11 % | 39 | 219 |

Les replis passent de 84,50 % à 15,12 % des 258 champs. La comparaison des deux chronologies montre que les 40 admissions précédentes, les 39 textes de repli, tous les liens antérieurs et toutes les images de décision et de preuve sont conservés. Les 179 nouvelles phrases diffèrent du repli qu’elles remplacent. Chaque champ porte sa propre signature. Aucun texte absent.

## Deux lectures du temps

- Lors d’une attente, la position de la pièce rayée et un repère dans la lumière proviennent de la grille de départ. Le nombre d’observations et la durée d’une attente antérieure proviennent de la décision capturée. Le dessin de la lumière peut se déformer sans déplacer son coin supérieur. Le retour exige une différence à l’intérieur de la zone mesurée et des rayures stables. Le lecteur recalcule les échantillons avec le modèle temporel existant, sans ajouter l’image finale dupliquée.
- Pour le trajet, le lecteur recalcule chaque position intermédiaire et sa phase dans le cycle mesuré. Il exige un clic cohérent et une trajectoire sans exposition prédite. Il vérifie les positions successives dans les images et la phase finale du retour sur le même plateau. Lors d’un changement de niveau, la preuve de fin d’origine conserve sa priorité. Un départ à l’image 1 décale de un le numéro d’image à vérifier.

Les références, la commande, la décision, l’arbre de clauses anglais, le rendu et le repli sont liés à l’admission. Les intentions sont recalculées sans retour. Leur identité avec le calcul complet est testée. Le retour exige en plus sa référence observée. Les signatures sont des verdicts de relecture, sans phrase affichable.

### Trois exemples

**A9, Check**

> Watch how the light and patrols move while the controlled piece stays on its tile.

> Check whether the horizontal stripes stay at pixel (11, 47). Follow the light at pixel (7, 10) and the patrols over 20 frame intervals.

**A17, Observed**

> The striped piece was still at row 47, column 11 in the return. The sequence now supports a light and patrol pattern that repeats every 192 sampled frames. SIC can use it to predict when a path stays clear.

> The horizontal stripes stayed at pixel (11, 47) while the light changed in frame 2. 201 consecutive observations support a cycle of 192 frame intervals, so SIC can test a route with the measured cycle.

**A63, Check**

> Check whether the controlled piece reaches the striped exit at row 11, column 51 as the lighting changes.

> Follow the horizontal stripes from pixel (15, 27) over 60 frame intervals. Check whether the horizontal stripes cover the vertical stripes at pixel (51, 11) in frame 61 if frame 1 shows the initial position.

Le cycle de 160 intervalles à A63 concerne la répétition du signal. Les 15 cases du trajet demandent 60 intervalles. La [capture de qualification](EVAS-A63.png) montre la superposition des rayures à l’image 61. Le renvoi A59 mène à la mesure antérieure.

## Replis maintenus

| Décision | Why | Check | Observed | Motif |
|---|---:|---:|---:|---|
| Choix entre itinéraires | 2 | 0 | 4 | Les arguments de classement ne sont pas ceux du cycle mesuré. |
| Fin d’un trajet engagé | 1 | 1 | 0 | La justification dépend de la continuation du plan. |
| Passage direct | 2 | 2 | 1 | Une grille momentanément sombre ne prouve pas un cycle. |
| Attente | 0 | 0 | 14 | Cinq interruptions et neuf retours sans changement démontré dans la zone retenue. À A49, la cause de l’interruption reste inconnue. |
| Changement de refuge | 5 | 0 | 5 | L’absence d’exposition enregistrée ne prouve pas la sûreté future. |
| Trajet synchronisé | 0 | 1 | 1 | À A36 la sortie est partiellement masquée au départ. Le plateau suivant ne vaut pas preuve de translation. |

## Qualification et limites

- [Témoin Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49061305550), archive 16654124804. Le passage navigateur réussit. Les contrôles partagés signalent la perte des admissions au build, déjà sur le code initial d4ea4016. Les tests de récupération signalent alors deux échecs supplémentaires. Le site privé v398 a donné le même comptage EVAS. Sur cette version, les deux contrôles résiduels de C11 ont abouti en SIC. ISOS a gagné en 33 actions avec 89 composés et 10 replis, GIGO en 70 actions avec 198 composés et 12 replis.
- Réconciliation ciblée de cinq producteurs dans quatre catalogues. Les quatre fichiers retrouvent les catalogues historiques si l’on inverse uniquement les substitutions d’empreintes. Les textes, assertions, gardes et refus sont inchangés. Le registre navigateur recalculé a conservé son SHA-256 `838d5d8bca2ebcea5aa12d94fdd7987cafe096933efe8c5993d1f4c6d6a26bcc`. Les 957 champs de FT09, ESCT, SPOR et des cinq récupérations passent. Les 132 champs du contrôle du lot 3 sont vérifiés.
- Premier candidat [49063256853](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49063256853). Chronologie réussie. Le test de l’ancienne projection ESCT omettait une source partagée de la grammaire à vérifier. Le dernier candidat contrôle les cinq sources modifiées depuis G et conserve la comparaison de tout le reste du catalogue.
- [Chromium 141 final](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49068928466) sur 9fd27bf7. [Archive 16657253841](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49068928466/artifacts/16657253841), SHA-256 `1307c34ab0161a264c413583d59056a86df42e9269bdf2dfbdfc4a66fbdb559b`. [Chronologie](EVAS-browser.json), 86 grilles avant décision, 172 images de preuve, 56 comparaisons, 504 liens suivis dont 42 nouveaux. Les couleurs calculées sont rgb(227, 225, 223) et rgb(232, 149, 56). Les replis conservent la mention « Prewritten explanation ». Treize tests de composition, dont deux permutations de couleurs, et 21 tests protégés passent. Sept tests ordinaires sur neuf réussis. Le rapport complet conserve les deux échecs historiques de grammaire dans sic-lot1-circuit et sic-lot1-input-ordinary.
- Le contrôle DC22 distingue toujours le changement de contour A195 du transport confirmé A196. Le reset SS04 reste entre A130 et A131. Le retour vers A120 est vérifié dans le [reçu v384](../delivery-384/receipts.json), sans nouveau parcours privé de ces deux témoins.
- Main a intégré la PR #338 pendant la qualification. Les catalogues de HANO ajoutent 180 admissions et préservent les précédentes. Le contrôle du lot 4 et le recalcul des 179 propositions à l’identique passent sur l’arbre combiné.
- La PR #339 a ensuite livré les contacts de SK48 sur d1d623be. Les 179 admissions temporelles sont identiques après rapprochement. Sur cette dernière tête, [continuité SIC](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49068932473) et [rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49068932559) terminés avec succès. Les [compteurs](EVAS-stats.json), le [classement des décisions](temporal-audit.json) et les [empreintes de compilation](bundle.sha256) viennent de la même archive.

## Livraison et contrôle privé

La PR #341 est fusionnée sur `d6afd73d8bf48a63f8d5073f11db4c74e11eb332`. La version privée 401 utilise la source Sites `5f7259cf31437ff830a35265fb4c9160bd074096`. Les deux commits et la tête qualifiée ont l’arbre `15c9f65adf272460d52e83291208ee72c39e65f6`. Les 512 fichiers du paquet et les treize empreintes de compilation ont été rapprochés. Politique d’accès conservée à l’identique.

[Relevé du domaine privé](served.json). L’ouverture du lien de partie a lancé le SIC depuis L1. Le verdict officiel WIN apparaît avec 86 gestes, six niveaux et 85 plans terminés. Dans Current decision puis Resolution summary, les compteurs de session sont restés à 76/10, 82/4, 61/25 après réouverture depuis Present. Le résumé se rafraîchit sans recharger la page, dont l’URL a évolué vers le niveau 6. Aucun champ absent et aucune récupération.

La Full timeline a été lue aux six niveaux. Les six sommes de contrôle par niveau coïncident avec celles de l’archive de qualification pour la suite des numéros, champs, statuts, textes normalisés et couleurs calculées. Les 219 compositions et les 39 replis sont visibles. Les 39 replis portent la mention attendue. Le parcours privé a vérifié les deux paires d’images A17 et A18, le bouton de comparaison entre ces deux gestes, le lien de A63 à A59 (181 observations pour 160 intervalles) et le retour par numéro à A63. Le plateau de décision est affiché et les deux vues de fin montrent les rayures horizontales passant du bas à gauche à la sortie en haut à droite à l’image 61. Les 504 liens ont été suivis dans Chromium de qualification. Sur le domaine, la vérification des liens est ciblée.

Les deux contrôles postfusion de C11 ont réussi, [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49023270787) et [strict](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49023270804). Les deux contrôles de C12 ont aussi réussi après fusion sur le même arbre. La [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49070436867) valide les 30 contrôles et la réconciliation finale. Les [rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49070436897) valident 11 contrôles sur 11.

## Note de lecture

**4,5/5 pour le résumé ordinaire.** La liaison A17–18 rend vérifiable le passage d’une série d’observations à un premier trajet testé. A63 distingue l’intervalle de l’image à inspecter. Le Why antérieur utilise encore « 60 frames » et le point cliqué se situe un pixel à l’intérieur des rayures. La répétition de 51 attentes de même forme, le passage entre pixel (x, y) et ligne-colonne et l’absence de diagnostic visuel de certaines interruptions limitent la fluidité. La note éditoriale C10 concernait une projection différente. L’indication provisoire de 1,8/5 du candidat F dans l’interface reste séparée de ce jugement.

## Lot 1

Projection mixte de 21 jeux, 136 niveaux, 3 886 commandes et une récupération. Sur 11 661 champs, le lot passe de 6 868 composés et 4 793 orange (41,10 %) à 7 047 composés et 4 614 orange (39,57 %). Les dix-huit jeux sans nouvelle note conservent leur dernière mesure historique. Les colonnes C11 et C12 ne contiennent que les notes du résumé ordinaire effectivement relu.

| Jeu | C10 | C11 | C12 | Composés / orange v384 | Derniers composés / orange |
|---|---:|---:|---:|---:|---:|
| CD82 | 4,7 | — | — | 151 / 182 | 151 / 182 |
| DC22 | 4,8 | — | — | 1509 / 381 | 1509 / 381 |
| ETAG | 4,7 | — | — | 690 / 132 | 690 / 132 |
| EVAS | 4,8 | — | 4,5 | 40 / 218 | 219 / 39 |
| FITE | 4,7 | — | — | 71 / 121 | 71 / 121 |
| FUIT | 4,7 | — | — | 294 / 276 | 294 / 276 |
| G50T | 4,8 | — | — | 284 / 619 | 284 / 619 |
| GIGO | 4,7 | 4,6 | — | 27 / 183 | 198 / 12 |
| GORI | 4,7 | — | — | 99 / 39 | 99 / 39 |
| HOLE | 4,7 | — | — | 182 / 52 | 182 / 52 |
| ISOS | 4,7 | 4,5 | — | 11 / 88 | 89 / 10 |
| KEYD | 4,8 | — | — | 209 / 250 | 209 / 250 |
| KLOT | 4,7 | — | — | 262 / 38 | 262 / 38 |
| REGN | 4,8 | — | — | 35 / 361 | 35 / 361 |
| SB26 | 4,8 | — | — | 223 / 149 | 223 / 149 |
| SP80 | 4,7 | — | — | 234 / 96 | 234 / 96 |
| SS03 | 4,8 | — | — | 1285 / 188 | 1285 / 188 |
| SS04 | 4,7 | — | — | 466 / 866 | 466 / 866 |
| SWCH | 4,7 | — | — | 214 / 380 | 214 / 380 |
| THER | 4,8 | — | — | 82 / 59 | 82 / 59 |
| TU93 | 4,8 | — | — | 251 / 364 | 251 / 364 |
