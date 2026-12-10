# CN04 — revue native du correctif propre, source 1bdb9353

## Reprise et résultat vérifié

Branche `codex/sic-clarity-lot-4`, source native **1bdb93530c95b7e3d682f3fb0fdefb2969759214**. Run **48479980776**, artefact **16370501522**, archive `series02-04-1bdb9353.zip` (26 679 452 octets), SHA256 `0adc71de7fcee063b7ba2ecdb0f97367deda4f5ff288506804f0b7a4698c85bd` vérifié localement.

Le rejeu depuis L1 termine **6 niveaux, 240 actions, 0 récupération**. Traces, effets, préfixes par niveau et budgets sont identiques à F ; TypeScript et tests passent. Trace finale `9e71d73eb2dbe22346cc0c9e2837c16d83a75ffabffff44046682f5f2bac8965`. Le reçu précédent `57a94cee` avait échoué après A1 pour une propriété `undefined` dans l’état natif ; il ne qualifie pas CN04. Le test corrigé passe directement `family.state()` à la frontière JSON après A1, sans nettoyage par sérialisation, puis restaure A2 et le témoin réel A5.

**68 actions / 204 champs relus dans l’ordre**, exactement : A1–8, A17–20, A28–33, A38–40, A52–56, A77–84, A91–93, A137–142, A192–203, A209–213 et A233–240. Les 172 autres actions, dont L4, ne reçoivent aucune nouvelle note éditoriale.

| Champ | Proposé blanc | Maintenu orange |
| --- | ---: | ---: |
| Why | 20 | 48 |
| Check | 32 | 36 |
| Observed | 0 | 68 |

La note est **3,2/5 sur ce seul périmètre** (F : 1,7/5). Clarté 3 ; fidélité 3 ; continuité 2,5 ; utilité des preuves 3. La présence mécanique couvre **22/24 moments relus**, soit 4,6/5 sur cet axe ; elle ne vaut jamais admission. Le corpus natif identifie 24 moments dans cette portée, contre 22 dans le corpus historique : ces dénominateurs restent distincts. Le registre natif demeure à **0 admission éditoriale** ; les verdicts sont une proposition documentée, aucun registre commun n’est modifié.

Les 68 lignes du journal natif ont été vérifiées par offset, taille et SHA256, ainsi que leurs faits de choix et leurs observations publiques. Les **204 textes hérités** et les **68 Observed composés** sont identiques à F. Les frames avant/après de 31 preuves F sont identiques. Huit triptyques de ce reçu ont été inspectés : A1, A29, A31, A39, A83, A202, A203, A240 ; les inspections antérieures A5 et A93 sont réutilisées seulement après identité des frames.

## Gains vérifiés et limites, dans l’ordre du parcours

**A1–8 : mesurer, puis réutiliser.** A2 remplace « The measured response to Up is a move of 1 cell up » par « The return of action 1 showed the upward movement of 1 cell with Up », puis localise le prochain test au pixel (13,10) et le rattache à l’appariement des connexions. `lastMotion.input=ACTION1`, `delta=[0,-1]`, `proofRef=...revision:2:frame:c14276438c6b88cc` est bien le retour A1. Why et Check sont proposés blancs pour les huit mesures directionnelles relues. La première mesure A1 reste orange : sa reformulation n’apporte pas un gain clair sur l’héritage.

A6 explique les **deux pressions Space restantes** et cite correctement A5. A7 n’en demande plus qu’une ; `rotationProofRef` conserve le même retour discriminant de A5, distinct de l’observation courante après A6. Le composé affiche toutefois « the earlier action ». Why reste orange, comme A55 dont le témoin est A53. Check garde le quart de tour horaire et les autres positions, avec une cellule solide pour retrouver la bonne pièce : il est proposé blanc indépendamment de Why. Observed demeure orange : « 207 pixels changed » ne remplace pas la mesure du quart de tour qui justifie la suite.

**A28–33 : ne pas effacer l’incertitude entre familles.** La fin du premier trajet ne termine pas L2. Le couple testé en A29, la nouvelle identification en A30, le test cavity A31 et la reprise A32 doivent conserver les résultats ambigus du modèle précédent. Les producteurs coupled/cavity partagés perdent l’identité des pièces et n’ont pas de Check composé. Les Observed génériques masquent l’incertitude qui explique le prochain test. Aucun fait de rejet absent du choix n’est inventé. Les champs concernés restent orange ; le JSON contient le cas et le test proposé pour l’intégration commune.

**A39 : retrouver une vraie cellule sur le plateau.** Avant : « Select the piece at row 5, column 13 ». Ce coin de boîte est vide. Après : « Select the piece containing the solid cell at row 11, column 13 with Click at pixel (40, 34) ». La sélection pointe bien la pièce en L en haut à droite, et son changement d’apparence est visible sans déplacement. `pieceCell=[12,10]`, `point=[39,33]`, `grid={unit:3,phase:[2,2]}` proviennent du modèle retenu. Les quatre sites d’appariement sont désormais énumérés, et la dépendance aux autres pièces est conservée par `requiresOtherMoves=true`. Check est proposé blanc : il nomme la vraie pièce et mesure l’apparence comme `selectionChanged`, tout en gardant `portAgreement` sur les positions.

Why reste orange : « origin of footprint » remplace encore le **coin supérieur gauche** utile de l’héritage. Même limite sur les déplacements et leurs Checks. La cellule solide qui identifie une pièce n’est pas son coin de boîte ; A80 et A212 rendent cette différence manifeste. Le terme précis de coin relève de la grammaire commune : cas et test préparés, aucune modification commune ni phrase libre injectée.

**A77–93 : orientation, approche, puis essai de chevauchement.** A78 teste Space ; A79 réutilise sa mesure avec une pression restante. A80–82 approchent le passage parce que la recherche n’a trouvé aucun trajet séparant les matières solides ; A83 est le premier essai de chevauchement de cette chaîne. Il ne proclame pas une permission générale. A93 revient à une dernière étape séparée. Les faits `allowsOverlap`, `overlapping` et le trajet retenu soutiennent exactement cette distinction. Le repère « origin of footprint » bloque toujours l’admission des Why/Check de trajet ; le résultat générique bloque Observed.

**A137–142 puis A192–203 : localiser un contrôle qui change.** Les tests de forme donnent maintenant la cellule blanche, le pixel et la pièce dont les connexions pourraient changer. Les nouvelles sélections A141/A196/A201 localisent la première pièce encore non mesurée, leur nombre, et conservent « may reveal ».

La correction A202→A203 est native : « Click at pixel (25, 34) tests the white cell at row 11, column 8 » devient « Click at pixel (31, 34) tests the white cell at row 11, column 10 ». `control.cell` passe de `[7,10]` à `[9,10]` et `point` de `[24,33]` à `[30,33]` ; `revealedBySelection=true` ne prouve pas que la sélection a révélé ce nouvel emplacement. La phrase ne l’affirme plus. Les deux images montrent le contrôle blanc déplacé avec la transformation. Why et Check sont proposés blancs sur les neuf tests de forme relus ; Observed reste orange car il ne raconte pas cette transformation.

**A212–240 : étapes d’assemblage et preuve finale.** Le plan conditionnel d’A212 détaille les trois appariements de la pièce et le besoin que les autres atteignent leur position. A234 identifie une vraie cellule de la dernière pièce, puis A235–240 diminue le nombre de mouvements restants. Le dernier Observed composé « SIC completed level 6 » perd la preuve héritée de **huit paires**, de la séparation des matières et de l’animation conforme. Ces faits restent séparés de l’achèvement officiel. Même règle pour les deux paires à A18 et les trois à A93.

## Prochaine action exacte et ouverture Playground

La prochaine action d’intégration est d’ajouter le terme commun de **coin supérieur gauche**, de résoudre les rangs historiques **A7→A5** et **A55→A53**, puis de composer les observations structurées de mouvement, rotation, forme et appariement. Reprendre ensuite les mêmes 68 actions et leurs trois champs. Les **152 champs refusés restent orange**. Aucun nouveau rejeu n’est nécessaire pour cette revue sans nouvelle mutation.

Ouvrir CN04 sur la source **1bdb9353** (numéro global puis numéro dans le niveau) :

| Lien à inspecter | Actions globales | Niveau et actions locales |
| --- | --- | --- |
| Mesure, témoin de rotation, début du trajet | A1–8 | L1, actions 1–8 |
| Fin de trajet et reprise après ambiguïté | A28–33 | L2, actions 10–15 |
| Pièce en L, coin vide et vrai clic | A38–40 | L2, actions 20–22 |
| Rotation acquise puis réutilisée | A52–56 | L2, actions 34–38 |
| Orientation puis premier chevauchement | A77–84 | L3, actions 16–23 |
| Sortie et preuve des trois paires | A91–93 | L3, actions 30–32 |
| Contrôle local et sélection inconnue | A137–142 | L5, actions 1–6 |
| Contrôle blanc qui se déplace | A201–203 | L6, actions 10–12 |
| Nouveau contrôle puis trajet conditionnel | A209–213 | L6, actions 18–22 |
| Dernière pièce et huit paires | A233–240 | L6, actions 42–49 |

`CN04-native-review-1bdb9353.json.gz` conserve chaque texte avant/après, les 204 verdicts, les faits réellement utilisés, leurs références et les localisateurs natifs vérifiés, plus cinq cas/tests d’intégration commune.
