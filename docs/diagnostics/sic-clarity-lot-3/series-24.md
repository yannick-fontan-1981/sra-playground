# SIC · Lot 3 · Série 24

**SS01 et SS05 atteignent chacun 4,72/5.** La note publiée reste 4,7. À 4,75, elle passerait à 4,8. Le gain de précision est réel, mais la longueur de certains relais et les repères encore perdus dans les retours limitent la progression.

Sur les [21 jeux](SCORES.md#série-24), six moyennes progressent et quinze restent stables. La moyenne non pondérée des jeux, calculée avant l’arrondi des notes, passe de 3,921369 à 3,943810. Les cinq axes ont le même poids. Les [appréciations](series-24-rating-review.json) motivent les quatre premiers. Le cinquième mesure la couverture des moments décisifs sélectionnés. Une couverture complète ne garantit ni la qualité du texte ni son admission.

## Ce que lit le joueur

Un champ blanc présente la formulation composée admise pour cette décision et cette preuve. Un champ orange conserve le texte hérité. Sur 11 727 champs, **3 057 sont blancs (26,1 %) et 8 670 orange (73,9 %)**. La part blanche était de 24,5 %. Les 2 873 positions de S23 sont toutes conservées.

| Champ | Blancs S23 | Modifiés | Nouveaux blancs | Blancs réécrits | Modifiés restés orange | Blancs S24 | Orange S24 | Plus de 45 mots, S23 → S24 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Why | 943 | 17 | 12 | 3 | 2 | 955 | 2 954 | 1 057 → 1 062 |
| Check | 1 188 | 12 | 9 | 3 | 0 | 1 197 | 2 712 | 140 → 139 |
| Observed | 742 | 196 | 163 | 2 | 31 | 905 | 3 004 | 55 → 57 |

La [comparaison par jeu et par champ](series-24-field-comparison.json) distingue les candidats de l’hérité et de S23. L’hérité est identique sur les deux campagnes. Les 3 909 gestes ont maintenant les trois candidats. Chaque modification est confrontée au [texte hérité et au candidat S23](series-24-reading.json), avec les empreintes des images avant et après. Les [votes](votes-24.json) distinguent 184 gains, huit reformulations déjà blanches et 33 réserves. Les décomptes de longueur concernent les candidats, y compris ceux que le lecteur ne voit pas.

| Nombre de champs blancs sur un même geste | 0 | 1 | 2 | 3 |
|---|---:|---:|---:|---:|
| S23 | 2 665 | 280 | 299 | 665 |
| S24 | 2 519 | 403 | 307 | 680 |

Pour 146 gestes, au moins un champ composé apparaît pour la première fois. Seuls 680 gestes ont les trois champs en blanc. SU15, SYME, TN36 et WEAV reposent encore entièrement sur les textes hérités. Le [détail par geste](series-24-display.json) sépare cette lecture de la couverture décisive.

## Vérifications

- La [référence](series-24-baseline.json) vient des archives signées de S23. Les 21 jeux repartent du niveau 1 sur `7b44decb1b85317c1c0a2ebad02f95e69a4fc78c`, avec un seul worker par jeu. Les [résultats natifs](series-24-results.json) conservent 141 niveaux, 3 909 gestes et 2 546 reprises. Les commandes, traces, preuves avant et après, budgets, récupérations et résultats sont comparés à S23. Le seul reset de SS01, compté séparément, garde son motif.
- Le [manifeste](series-24-manifest.json) réunit les sources et les empreintes. La relecture a réussi sur [48801051353](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48801051353) et [48801051508](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48801051508). Le second run était initialement absent de la liste retournée. Le [contrôle supplémentaire](series-24-panel-contrast.json) [48801411155](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48801411155) confirme les 3 072 gestes du panel sans les ajouter au bilan.
- Les runs stricts [48805376543](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48805376543) et [48805376535](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48805376535) ont réussi, soit 38 jobs et 45 archives vérifiées. L’archive principale est [16536258639](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48805376543/artifacts/16536258639). L’empreinte commune de la source mesurée est `61fa8ac6214feb59911a13e4363374c32ba7e7b8490b6b91207f4ad606f2ef82`.
- La [projection](series-24-signatures.json) des 3 909 gestes confirme 3 057 signatures actives. 30 signatures ont été recalculées, dont huit avec un texte différent. Les 43 signatures historiques inactives de SMLP et les 7 variantes non enregistrées de CLRS restent hors du décompte blanc. Retirer la preuve indispensable fait échouer les 13 611 projections testées.
- La [validation](series-24-validation.json) retrouve le registre historique à l’identique, sans diagnostic supplémentaire. TypeScript et les 310 tests répartis en neuf groupes ont réussi.
- Chromium vérifie 453 décisions des 21 jeux, 1 359 champs, 1 352 images et 3 357 liens. Les empreintes des textes affichés et les couleurs concordent avec le choix entre candidat et héritage. Sur 1 299 champs vus dans les deux campagnes, 37 ont changé à l’écran. L’échantillon Chromium est plus restreint que le contrôle exhaustif des signatures.
- La [continuité](series-24-continuity.json) conserve les mesures de 26 cohortes, 27 jeux, 175 niveaux, 8 551 actions, 4 945 continuations et 866 séries. Les traces de SS08 et SS09 sont inchangées sur huit niveaux chacune, avec 463 et 739 actions.

## Durées des contrôles distants

| Phase | Temps mural en s | Groupes rejoués | Pic simultané | Rejeux cumulés en s |
|---|---:|---:|---:|---:|
| Relecture | 879,732 | 9 | 7 | 1671,003 |
| Second contrôle du panel | 934,840 | 8 | 8 | 1489,666 |
| Qualification | 2577,993 | 9 | 8 | 1777,359 |
| Ensemble, sans doublon | 3940,733 | 26 | 10 | 4938,028 |

Le [temps mural](series-24-execution.json) va de la première ligne horodatée au dernier contrôle. Le cumul additionne les étapes de rejeu du lot. Le pic concerne ces mêmes étapes. Pour la qualification, les parties natives seules représentent 1564,054 s cumulées. Le cumul des étapes comprend aussi les traitements du lanceur.

## Reproduire les contrôles sans nouvelle partie

Placer les archives `ss.zip` et `readings-0.zip` à `readings-7.zip` dans chacun des deux répertoires S23 et S24. Les décompresser dans leurs sous-répertoires homonymes. Ajouter à S24 les huit `proofs-N.zip` et les 28 archives de continuité dans `continuity/<identifiant>.zip`. Conserver leurs métadonnées GitHub dans `continuity/artifacts.json`. Les identifiants, tailles et empreintes figurent dans les manifestes [S23](series-23-manifest.json) et [S24](series-24-manifest.json).

Depuis la racine du dépôt avec Node 24 et Python 3, exécuter `python3 docs/diagnostics/sic-clarity-lot-3/reconcile-24.py <S23> <S24>`. Le script relit les reçus et les captures, vérifie les positions, les refus et les textes, puis reconstruit les résultats. Les jugements éditoriaux restent documentés séparément.

## AMZE

Moyenne 4,12 → **4,12**. Note publiée 4,1 → 4,1. Sur 34 gestes, 0 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 34 → 34 · Check 6 → 6 · Observed 0 → 0.

A29 · Deux trajets de six et dix sauts sont comparés. Le retour compte des pixels sans nommer la flèche qui reçoit le contour. Les trois canaux conservent les formulations de S23.

## CAVA

Moyenne 3,78 → **3,78**. Note publiée 3,8 → 3,8. Sur 83 gestes, 72 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 0 → 0 · Check 11 → 11 · Observed 0 → 0.

A2 · La future case éclairée du trajet est située. A72 accumule des hypothèses que le retour en pixels ne départage pas. Les trois canaux conservent les formulations de S23.

## CLRS

Moyenne 3,7 → **3,7**. Note publiée 3,7 → 3,7. Sur 84 gestes, 10 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 72 → 72 · Check 72 → 72 · Observed 0 → 0.

A84 · Right poursuit le trajet des deux pièces rouges. Le contrôle donne les deux positions successives de la marque de sélection. Le retour candidat annonce la réussite du niveau sans mentionner la correspondance de toutes les couleurs, que précisait l’hérité. Les trois canaux conservent les formulations de S23.

## DAME

Moyenne 3,72 → **3,72**. Note publiée 3,7 → 3,7. Sur 65 gestes, 54 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 3 → 3 · Check 11 → 11 · Observed 0 → 0.

A57 · Le Check distingue la case d’arrivée et la pièce franchie. Le parcours entier conserve des retours peu explicatifs. Les trois canaux conservent les formulations de S23.

## ELAS

Moyenne 3,56 → **3,56**. Note publiée 3,6 → 3,6. Sur 268 gestes, 251 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 1 → 1 · Check 17 → 17 · Observed 0 → 0.

A6 · La couleur attendue sous la pièce déplacée est nommée. Les références changent parfois malgré le bon déplacement et les retours restent génériques. Les trois canaux conservent les formulations de S23.

## KA59

Moyenne 3,50875 → **3,54**. Note publiée 3,5 → 3,5. Sur 311 gestes, 267 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 2 → 2 · Check 41 → 42 · Observed 0 → 0.

À A1, le candidat Check manquait sous S23. Le nouveau texte conserve le contrôle d’immobilité de l’hérité et indique le centre en (29, 32) avant toute sélection constatée. Seule la couverture change, de 31/32 à 32/32. Cette fraction explique à elle seule le passage de 3,50875 à 3,54.

## LF52

Moyenne 3,54 → **3,64**. Note publiée 3,5 → 3,6. Sur 713 gestes, 532 entièrement orange et 1 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 9 → 9 · Check 46 → 46 · Observed 3 → 138.

Le mouvement du cadre chargé contredit la prévision à A155. Le cadre suivant occupe la case libérée. A156 confirme la prévision révisée, puis A157 sélectionne la pièce. A158 remplace les 45 pixels de S23 par le déplacement de (15, 27) à (27, 27) et l’appui maintenu en (21, 27). L’hérité donnait l’arrivée et l’appui sans situer le départ ni le centre de l’appui.

La [vérification des 161 sauts](series-24-jumps.json) étaye les 135 retours admis. Les 26 autres formulations localisent la pièce retirée mais perdent un décompte utile de l’hérité. La progression vient surtout de la mesure des deux extrémités et de la case franchie.

## LIFE

Moyenne 3,6 → **3,6**. Note publiée 3,6 → 3,6. Sur 139 gestes, 115 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 19 → 19 · Check 18 → 18 · Observed 0 → 0.

A38 · Le contrôle localise les marques à transférer et le cadre d’arrivée. Les comptages de pixels limitent la lecture de plusieurs effets. Les trois canaux conservent les formulations de S23.

## LKEY

Moyenne 3,62 → **3,62**. Note publiée 3,6 → 3,6. Sur 119 gestes, 95 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 13 → 13 · Check 19 → 19 · Observed 0 → 0.

A38 · Les hauteurs initiales ordonnées distinguent hauteur et permutation. La description de certains résultats reste à interpréter. Les trois canaux conservent les formulations de S23.

## LP85

Moyenne 3,82 → **3,82**. Note publiée 3,8 → 3,8. Sur 189 gestes, 160 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 20 → 20 · Check 23 → 23 · Observed 0 → 0.

A185 · Le candidat explique pourquoi les deux commandes mesurées permettent de viser trois marques en cinq clics, même avec zéro correspondance immédiate. Le retour compte 28 pixels. Il perd le changement du bleu au jaune et les sept emplacements que précisait l’hérité. Les trois canaux conservent les formulations de S23.

## POLA

Moyenne 4,06 → **4,06**. Note publiée 4,1 → 4,1. Sur 40 gestes, 36 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 4 → 4 · Check 4 → 4 · Observed 0 → 0.

A27 · Le Check oppose les deux sens de rotation au même emplacement. Le texte hérité distingue les cases attendues pour chaque sens. Les 50 pixels du retour candidat ne disent pas que le quart de tour observé est antihoraire. Les trois canaux conservent les formulations de S23.

## PRTL

Moyenne 3,42 → **3,56**. Note publiée 3,4 → 3,6. Sur 108 gestes, 62 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 24 → 24 · Check 39 → 39 · Observed 0 → 6.

À A85 et A103, S23 signalait dans les deux cas 38 pixels modifiés. L’hérité distinguait l’état des plaques et du passage. Le candidat localise désormais la première plaque en (49, 55) et la seconde en (39, 55). À A85, une seule est occupée et le passage en (56, 52) reste fermé. À A102, il s’ouvre pendant le transport. À A103, la dépose maintient l’ouverture. A104–106 suivent les deux appuis. Cette chronologie améliore surtout la fidélité, l’enchaînement et les preuves. L’occlusion à A107 exclut de déduire l’état du passage de cette seule image.

## SIGN

Moyenne 3,76 → **3,76**. Note publiée 3,8 → 3,8. Sur 271 gestes, 239 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 18 → 18 · Check 32 → 32 · Observed 0 → 0.

A116 · Le curseur et la position initiale de la marque mobile sont séparés. Des retours en pixels et plusieurs enchaînements restent peu lisibles. Les trois canaux conservent les formulations de S23.

## SMLP

Moyenne 4,4 → **4,4**. Note publiée 4,4 → 4,4. Sur 59 gestes, 49 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 9 → 9 · Check 10 → 10 · Observed 0 → 0.

A59 · Les huit modèles prévoient une arrivée des cinq pièces au temps 24. Les images 72 et 73 montrent les cinq couleurs à proximité puis leur disparition. Le voisinage du récepteur est visible. L’instant exact du contact simultané reste une prédiction. Les trois canaux conservent les formulations de S23.

## SS01

Moyenne 4,66 → **4,72**. Note publiée 4,7 → 4,7. Sur 444 gestes, 3 entièrement orange et 359 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 382 → 383 · Check 439 → 440 · Observed 389 → 393.

À A69, l’hérité décrivait les deux pièces immobiles et S23 ne signalait que le motif mobile. Le nouveau retour réunit ces deux observations. Les pièces en (27, 21) et (21, 39) restent fixes tandis que le motif distinct passe de (27, 39) à (27, 36). Why passe de 325 à 205 caractères et Check de 329 à 174. À A434, le partenaire reste en ligne 15, colonne 14 pour le transfert. À A440, la case libérée après la poussée prépare l’accès à la colonne suivante. Space reste une hypothèse tant que le transfert n’a pas eu lieu. Ces corrections améliorent la clarté, la fidélité et l’enchaînement.

Les [témoins](series-24-witnesses.json) conservent 28 comparaisons, 13 interruptions décrites et les trois retours immobiles A191, A269 et A298. La vignette identique, les commandes inchangées et l’absence de progression ne prouvent aucun contact. Les Why de ces tests restent orange. La récupération de niveau 6, séquence 279, conserve `sic_observed_transport_deadlock`. Les trois gestes entièrement orange, A15, A26 et A28, situent la cible lointaine sans préciser dans Check où doit aboutir le pas immédiat.

**Limite.** Les trois images fixes ne prouvent aucun contact. A434 et A440 restent longs. Dix Why dépassent 45 mots.

## SS05

Moyenne 4,68 → **4,72**. Note publiée 4,7 → 4,7. Sur 393 gestes, 0 entièrement orange et 320 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 333 → 344 · Check 392 → 392 · Observed 350 → 363.

À A319 et A327, l’occupation de la marque en ligne 9, colonne 11 est temporaire. L’hérité pouvait laisser croire qu’il fallait la conserver. S23 énumérait les déplacements. Le nouveau Why annonce la libération suivante et le retour A328 situe la marque vide et celle qui reste occupée. Les Why A320 et A329 restent orange. À A384, atteindre la ligne 12, colonne 15 est une étape. L’ouverture du passage en ligne 18, colonne 13 dépend de la marque en ligne 19, colonne 15. Le retour reste orange car il regroupe les deux marques maintenues sans situer celle de la ligne 15, colonne 7.

Les Check A383 et A388 passent de 271 à 260 et de 290 à 282 caractères. Le contrôle compare les coordonnées dans leur ordre et préserve les conditions. La fidélité et l’enchaînement gagnent chacun un dixième. La clarté reste stable car 17 Why dépassent 45 mots, contre 11 sous S23. Les 81 moments couverts de S23 sont conservés.

**Limite.** A320 explique peu la libération. A329 reste dense. A384 regroupe deux marques maintenues. A383 et A388 ont encore 260 et 282 caractères.

## STCK

Moyenne 3,86 → **3,96**. Note publiée 3,9 → 4,0. Sur 52 gestes, 37 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 0 → 0 · Check 8 → 15 · Observed 0 → 5.

Le retour A16 de S23 se limitait à 309 pixels modifiés et à une confirmation générale. Le candidat reprend les trois positions de l’hérité et ajoute l’image 32. La pile contrôlée est en (31, 34), deux couches restent en (31, 18) et trois en (55, 22). À A26, le total des autres piles baisse de cinq à trois couches à l’image 31. Ces résultats mesurés renforcent l’axe des preuves.

Les sept Check précisent la couche bleue à A30, l’instruction verte puis rose à A31–32, la disparition de la dernière couche à A35 et A41, puis l’instruction verte ou cyan avec la pile contrôlée à A36 et A42. A28 perd la portée du constat sur le champ visible et A38 la disparition en (49, 30). Ces deux retours restent orange.

## SU15

Moyenne 3,52 → **3,52**. Note publiée 3,5 → 3,5. Sur 122 gestes, 122 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 0 → 0 · Check 0 → 0 · Observed 0 → 0.

A62 · Les marges du clic prévu et du choix alternatif sont présentées comme des projections. Le Check et les comptages de pixels ne suffisent pas à expliquer certains détours. Les trois canaux conservent les formulations de S23.

## SYME

Moyenne 4,6 → **4,6**. Note publiée 4,6 → 4,6. Sur 78 gestes, 78 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 0 → 0 · Check 0 → 0 · Observed 0 → 0.

A78 · Trois modèles prédisent le bleu à la place du vert. L’image 2 confirme ce changement et la stabilité du reste du motif. Les trois pixels modifiés hors du motif sont comptés sans en expliquer la fonction. Les trois canaux conservent les formulations de S23.

## TN36

Moyenne 4,02 → **4,02**. Note publiée 4,0 → 4,0. Sur 138 gestes, 138 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 0 → 0 · Check 0 → 0 · Observed 0 → 0.

A97 · La destination immédiate est distinguée du trajet. Certains Check perdent le chemin que précisait l’hérité. Les trois canaux conservent les formulations de S23.

## WEAV

Moyenne 4,4 → **4,4**. Note publiée 4,4 → 4,4. Sur 199 gestes, 199 entièrement orange et 0 entièrement blancs.

Champs blancs par canal, de S23 à S24 · Why 0 → 0 · Check 0 → 0 · Observed 0 → 0.

A199 · Une mesure antérieure de Down puis Right justifie le choix du vert de la colonne. Les seize centres coïncident avec la référence dans une même image. Le maintien de la couleur d’une colonne à un autre croisement appuie la prévision sans garantir le même effet partout. Les trois canaux conservent les formulations de S23.
