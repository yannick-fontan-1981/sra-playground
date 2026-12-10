# Série 3 — revue complète GRAV et KATA avant le dernier correctif éditorial

Branche : `codex/sic-clarity-lot-5`. Reçu relu : **`efef857a2c3e5262a097c8e59e67a1f1099460f9`**, run **48474888179**, archive SHA-256 **`6d426ac2604d7acf8c587b4576c63482ef0b38bfcd6226c5fd99dfd1747832a2`**. Les 16 tests de ce gel et TypeScript passent ; les parcours natifs depuis L1 sont identiques à F : GRAV **6 niveaux / 80 actions**, KATA **6 / 144**. L'intégration sur main et le site restent différés.

## Périmètre réellement relu

Lecture chronologique des **240 champs GRAV** et **432 champs KATA**, en comparant chaque Why, Check et Observed au texte hérité sur la même action. Les 224 lignes brutes ont été vérifiées par leurs offsets, longueurs et SHA-256. Les textes hérités/composés et les faits de choix sont identiques au reçu `9b27c536429fcab5c009e4978967ba2e03a995c0` ; la seconde lecture porte aussi sur les retours propres désormais transportés.

À `9b27`, le producteur écrivait `observationFacts`, alors que le contrat natif transmet `resolutionObservation`. Aucun résultat propre n'est crédité à ce SHA. Le gel `efef` corrige le transport : **GRAV 32 retours propres (17 immédiats, 15 réconciliés plus tard)** ; **KATA 144 (52 immédiats, 92 réconciliés plus tard)**. Le rapport conserve séparément la preuve de publication différée. Leur lecture ne signifie pas que le panneau commun les rend déjà.

Les preuves visuelles ont été ouvertes pour GRAV A44/A45/A53/A66/A74–A77/A80 et KATA A3/A15/A20/A45/A46/A68/A69/A75/A80/A103/A106/A144. Les autres gestes ont été relus dans leurs textes et faits ancrés ; aucune inspection visuelle exhaustive n'est revendiquée. Les planches et journaux restent dans les artefacts.

## Verdicts indépendants au SHA efef

| Jeu | Why passe / orange | Check passe / orange | Observed actif passe / orange | Retour propre proposé passe / orange |
| --- | ---: | ---: | ---: | ---: |
| GRAV, 80 actions | 51 / 29 | 56 / 24 | 21 / 59 | 25 / 7 sur 32 |
| KATA, 144 actions | 128 / 16 | 134 / 10 | 0 / 144 | 41 / 103 sur 144 |

« Passe » est un verdict éditorial sur ce champ, pas une admission automatique. Le texte hérité reste disponible en orange tant que le champ n'a pas été qualifié puis raccordé. Le retour propre reste séparé de l'Observed actif dans tous ces comptes. Le fichier `series-3-efef857a-field-review.json` contient les 672 verdicts, les textes exacts, leurs empreintes, les ancres et les 176 verdicts de retour proposé.

## Lacunes propres regroupées dans le correctif final

**GRAV : relier le mouvement au prochain contact.** A53 et A64 nommaient d'abord une pièce qui n'était pas celle du contact à préparer. A66 nommait la montée jaune puis un futur contact bleu sans dire que la jaune dégageait son corridor. À A74–A77, il faut distinguer libérer une pièce, la replacer contre le bon bord, puis activer l'attache. Un contact physique n'est pas encore un contact maintenu. Check A75/A76 perdait la condition héritée « attache toujours relâchée ».

Les retours GRAV A44/A45/A71/A72 héritaient aussi d'une limite de deux mouvements : la pièce qui établissait le contact annoncé pouvait en être absente. Le crop reproduisait cette omission. Le correctif conserve ces deux mouvements utiles et ajoute le mouvement décisif, avec ses régions avant/après. A66 montre également le corridor concerné. Le calcul de la route, le contre-factuel d'omission et les apprentissages restent inchangés.

**KATA : nommer ce qui change quand l'ancre reste fixe.** Les dix gestes Space de placement disaient que le contour « reaches pixel X » depuis le même pixel X. Le correctif nomme la rotation projetée, l'ancre stable et une cellule nouvellement couverte à vérifier. Les poses et le contrôle mesuré sont ceux utilisés par la route. Les preuves de ce contrôle sont ajoutées aux références du motif. Les premiers choix des niveaux à plusieurs pièces indiquent le réemploi des contrôles conservés ; les deux essais Down qui suivent un Up sans déplacement gardent ce contexte utile.

À A45/A46/A75, le retour ne permet pas d'identifier un transform unique. Le correctif garde l'aire de 3 × 3 cellules, la cellule nouvellement couverte et cette incertitude, même quand le placement est bon. À A45, le contour retourné correspond néanmoins au contour projeté : cette correspondance permet de poursuivre la route. Les 101 retours de placement intermédiaire avec d'autres pièces posées doivent aussi répondre à Check : leur préservation a été mesurée, ou elle reste non confirmée. **22 de ces retours sont masqués par le contour sélectionné** et restent explicitement incertains. Cette mesure descriptive ne devient pas une nouvelle garde.

## Exemples avant / après proposés

Les formulations ci-dessous sont des projections locales du correctif sur les faits efef, **pas des textes déjà rejoués nativement au SHA efef**. Les textes complets et les ancres exactes sont dans `series-3-editorial-exemplars.json`.

| Ouvrir dans Playground | Avant | Après proposé et fait utilisé |
| --- | --- | --- |
| GRAV L3 geste 1, A44 | Résultat : mouvements jaune et bleu, puis 2 contacts. Le rouge visé par Check n'est pas montré. | Ajout du rouge `(49,37) → (49,9)`, qui touche le bord rouge supérieur ; ajout de ses crops. Les deux premiers mouvements restent. |
| GRAV L5 geste 9, A66 | Le jaune monte ; le texte saute ensuite au contact bleu projeté. | “The movement of the yellow piece at pixel (13, 49) cleared the route of the blue piece at pixel (9, 49).” Le jaune quitte la ligne du bleu, sans pièce ni obstacle restant entre ce bleu et `(53,49)`. |
| GRAV L6 gestes 5–7, A75–A77 | L'état relâché disparaît du Check ; le futur maintien est décrit comme un futur toucher. | Check demande que l'attache soit inactive. A76 constate le toucher rouge à `(41,9)` ; l'attache suivante permet de le conserver. A77 traite bien l'activation. |
| KATA L4 geste 9, A45 | “The model predicts that the selected outline at pixel (8, 13) reaches pixel (8, 13) with Space.” | Rotation horaire projetée à ancre fixe ; vérifier la cellule `(18,18)`. Le retour conserve l'aire, la cellule, l'ambiguïté du transform et l'accord avec le contour projeté qui autorise la suite. |
| KATA L1 geste 7, A7 | Le résultat confirme le déplacement mais ignore la question sur les autres pièces. | Déplacement d'une cellule `(18,3) → (13,3)` ; les positions des pièces posées restent non confirmées car elles sont masquées. |
| KATA L6 geste 3, A106 | Observed actif : “250 pixels changed.” | Le contour monte de `(3,28)` à `(3,23)`, garde sa forme et remplit son espace ; quatre placements restent, donc SIC peut sélectionner la prochaine pièce. |

## Notes limitées au périmètre relu

Les notes courantes provisoires évaluent uniquement les **triplets composés actifs** sur les parcours complets ci-dessus, sans créditer les retours proposés ni le texte hérité. La même grille à cinq axes est utilisée.

| Jeu | Clarté | Fidélité | Continuité | Preuves | Couverture décisive | Note |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| GRAV | 3 | 3 | 2,5 | 3 | 4,8 (26/27) | **3,3/5** |
| KATA | 3,5 | 3 | 2,5 | 3,5 | 5 (17/17) | **3,5/5** |

La couverture provient du `selectDecisiveMoments` existant au reçu 9b27 ; la présence des trois textes et les faits de choix sont inchangés à efef, et le parcours est identique. La présence technique ne vaut pas qualification sémantique. Le manque GRAV est le Check commun des relectures directionnelles. Les notes historiques F, **GRAV 2,8** et **KATA 1,7**, restent attachées à leurs trois échantillons et ne sont pas écrasées. Les lacunes de résultat et les liens chronologiques encore manquants bornent les notes courantes.

## Intégration commune réservée

GRAV conserve 48 actions du producteur commun. Les explorations directionnelles doivent nommer les formes déplacées et garder l'incertitude sur le contrôle direct. Les relectures A18/A21/A24/A27/A30/A33/A36/A39/A42 doivent dire pourquoi elles interviennent après ces clics et fournir un Check. Les résultats A32/A35/A41 doivent garder la région connectée modifiée ; A11/A43 doivent conserver le changement de couleur et l'incertitude sur la victoire.

KATA A68/A80 montrent que le matcher commun peut décrire un motif partiel à des coordonnées différentes de celles du contour sélectionné. Test proposé : faire concurrencer ce motif partiel et le retour propre typé, puis vérifier que le panneau répond au contour de la décision. Aucun défaut de concaténation n'est imputé au viewer : les candidats du rapport restent des alternatives séparées.

Le raccord commun doit associer les retours immédiats **et différés** à leurs références exactes avant/après, sans déplacer la publication des faits ni citer un retour futur dans Why. Il doit appeler les lecteurs propres avant les composeurs et conserver les rejets des preuves étrangères, malformées ou insuffisantes. Un résultat générique ne doit pas écraser une réponse propre qualifiée.

## Porte locale et prochaine action exacte

Correctif final préparé dans les deux producteurs propres et leurs composeurs : **21/21 tests locaux passent** avec `node --test tests/sic-matching-edges-clarity.test.ts tests/sic-preview-placement-clarity.test.ts`. Les tests comprennent les vrais chemins propose → record, les cas de préparation mesurés, les variantes invalides, les références de contrôle réemployées et la conservation explicite de l'incertitude. `editorial-tests.log` et le manifeste des huit blobs sont dans les artefacts.

Prochaine action : geler ces huit blobs avec ONDE, exécuter le typage complet en CI, rejouer **GRAV et KATA depuis L1**, comparer 80 et 144 commandes/effets à F, puis relire les textes modifiés et leurs nouveaux crops. Ouvrir GRAV **L3 gestes 1/2 ; L4 geste 4 ; L5 gestes 6/9 ; L6 gestes 4/5/6/7/10** et KATA **L1 geste 7 ; L3 geste 1 ; L4 gestes 9/10 ; L5 geste 6 ; L6 gestes 1/3/4/41**. Recalculer la couverture au nouveau SHA et ne mettre à jour ces notes qu'après cette revue.
