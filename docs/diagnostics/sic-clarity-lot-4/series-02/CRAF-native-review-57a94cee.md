# CRAF — revue native après correction des couleurs

Source `57a94cee059e66d9b3ff5651528bef8e57ebbb93`, run `48478834894`. Le jeu a été rejoué depuis **L1 : 6/6 niveaux, 106 actions, aucune récupération**, avec les traces, effets, préfixes de niveau et budgets identiques à F. Trace : `35ede3d950cc656d021d22f93eee9d75aafd29b6cbff327f1c993883bea7da58`. TypeScript et les tests ciblés passent. L’échec CN04 du même run, corrigé ensuite séparément, n’invalide pas ce reçu CRAF complet.

## Périmètre et verdicts indépendants

Relecture dans l’ordre de **L1–L3 A1–36**, puis **L6 A80–106** : **63 actions, 189 champs**. L4/L5 ne sont pas déclarés relus. Cette revue ne juge pas encore le correctif de phase préparé à son issue.

| Canal | Candidats éligibles au blanc | Héritage à conserver en orange |
| --- | ---: | ---: |
| Why | 15 | 48 |
| Check | 62 | 1 |
| Observed | 0 | 63 |

Why éligibles : **A2, A4, A11, A13, A18, A20, A22, A32, A34, A36, A81, A84, A86, A104, A106**. Check éligibles : toutes les actions relues sauf A5. Le registre reste inchangé et les admissions effectives restent nulles.

**Note : 3,2/5 pour ces seules 63 actions.** Clarté 3 ; fidélité 3 ; continuité 2 ; utilité des preuves 3 ; présence mécanique 5. Les 19 moments présents dans ce périmètre sont A1, A2, A5, A7, A9, A10, A11, A14, A15, A18, A20, A21, A27, A32, A36, A80, A84, A104, A106, tous avec trois champs composés. Cette présence 19/19 ne constitue pas une admission. Le corpus historique F employait 17 moments ; les dénominateurs sont conservés séparément.

## Preuves et réutilisation des images

Archive `series02-06-57a94cee.zip`, 12 370 513 octets, SHA256 `43e15be9da7a9c371658baed0e5bc2c270c861badd5f916a90baaaf69df3f2f2`.

Les **63 lignes natives** ont été vérifiées à leur offset, taille et SHA256. Leurs certificats et tableaux publics correspondent à `CRAF-review.json`. Les 189 textes hérités sont identiques à F ; les 63 Observed composés sont également identiques à F. Les tableaux avant/après sont exactement identiques à ceux des 12 preuves F déjà extraites : A1, A2, A4, A6, A7, A8, A9, A91, A94, A99, A104, A106. Les images peuvent donc être réutilisées sur ces seules actions sans supposer l’identité d’un cadre non comparé.

Sept triptyques natifs ont été inspectés pour cette revue : A2, A7, A9, A91, A94, A104, A106. Ils confirment la sélection jaune chargée dans le premier slot, le vert livré dans la demande creuse, les deux sorties bleues et les deux entrées vertes de la recette finale. A9 montre la soumission puis un nouveau plateau ; A106 contient une image du remplissage final. Ces deux preuves de fin ne sont pas interchangeables.

Les 189 comparaisons, les faits, preuves et verdicts sont dans `CRAF-native-review-57a94cee.json.gz`. Les contrôles détaillés sont dans `CRAF-native-57a94cee-verification.json` et recopiés dans ce JSON de revue.

## Résultats qui passent

**A1→A2, jaune ; A3→A4, bleu.** Le mauvais « selected black symbol » provenant du pixel vide a disparu. A2 nomme le « selected yellow symbol at pixel (5, 12) » et le slot « at pixel (47, 15) ». Les faits distinguent `clickedValue=5` de `selected.value=11` ; le contour serré, son centre et sa référence d’observation établissent le jaune. A4 conserve la même distinction pour le bleu9. Le Check demande indépendamment le bon remplissage et la disparition du contour de sélection.

**A18, A32, A84, A104.** Les opérations transférées nomment désormais les quantités et couleurs de leurs entrées et produits. A84 : « 1 pink symbol … may produce 2 blue symbols ». A104 : deux symboles verts peuvent produire un magenta. Le Check conserve les quantités, le retour au stock et le vidage des slots. Le verbe « may » garde le produit au statut de prévision avant le retour.

**Livraisons transférées.** A11/A13 et les suivantes relient le symbole sélectionné à une demande ouverte précisément située. L’ancienne formule « without another operation » est conservée dans son sens : aucune transformation supplémentaire n’est nécessaire pour tester cette correspondance directe. Les Check séparent le remplissage local, la disparition du contour et la progression du jeu.

## Défauts encore ouverts sur ce reçu

### Phase du chargement — correction privée requise

A15 dit « The slot … **stays empty** », alors que l’héritage date « Its operand slot **is empty** » et que le Check demande l’apparition du symbole dans ce slot. Le même défaut touche **A15, A17, A24, A26, A29, A31, A83, A88, A90, A93, A96, A98, A101, A103**. Ce n’est pas un défaut du moteur de rendu : le producteur privé choisit le verbe `stay`. La correction et un test distinct de la phase avant/après sont préparés dans `CRAF-phase-reprise.md`.

### Repères et premier test de livraison

Les Why guidés A1/A3/A6/A8 ont perdu le repère **solid**, pourtant retenu comme `valueSource='pointed_solid'`. Ils attribuent aussi à une « operation » l’obligation de sélection juste avant une livraison. Le texte hérité parlait plus prudemment de l’usage du symbole.

A7/A9 ont maintenant la bonne couleur mais perdent la forme creuse de la demande et le caractère explicite d’un test de livraison. Les faits conservent `diagram_point_hollow_matches_tight_value_count=1`, donc le contour de la bonne couleur peut servir de repère. Les Why restent orange sur le présent SHA.

Les sélections transférées disent seulement que la recette ou la demande a besoin du symbole « from the stock ». Elles ne situent pas le stock sélectionné, ni la demande dont le cadre est déjà conservé. A5 conserve une attente de comparaison mais omet le lieu du retour **au stock**. Ces pertes propres au producteur accompagnent le correctif de phase.

### Chaîne des intermédiaires — le fait utile n’est pas encore retenu

**A27→A28**, puis **A91→A94→A99→A104** : les quantités sont maintenant fidèles, mais le lien au besoin suivant demeure absent. A94 explique qu’une entrée rose peut produire deux bleus et que ces bleus ne correspondent à aucune demande ouverte. Le lecteur ne sait toujours pas pourquoi ce détour sert la demande finale.

Le planificateur a utilisé un chemin de stock et de demandes, mais le job retenu ne contient pas son futur consommateur. Le producteur ne doit pas inventer une recette ultérieure en relisant le succès futur. Ce manque relève du chemin retenu par le producteur propre/planificateur ; il ne doit pas être artificiellement classé comme commun. Prochain test proposé : conserver le besoin aval qui a réellement motivé le premier job, puis faire varier le stock ou une demande pour vérifier que le consommateur change avec le chemin choisi. Une simple absence de demande de la couleur produite ne prouve pas à elle seule ce besoin aval.

### Observed — commun, inchangé

Les comptes de pixels et les seuls achèvements officiels perdent les couleurs de slots et demandes, les contours de sélection, le vidage des inputs et les quantités produites. A94 ne dit pas que deux bleus reviennent au stock. A106 ne dit pas que la demande magenta est remplie et que le contour disparaît. Ces champs restent orange, séparément des gains de Why ou Check.

## Reprise exacte

Intégrer la correction privée de phase et de repères, exécuter les tests ciblés, puis rejouer **CRAF depuis L1 avec MIND** sur le prochain SHA gelé. Conserver les quatre comparaisons F et relire les mêmes 63 actions/189 champs. La note de 3,2 reste celle du présent reçu jusqu’à cette nouvelle relecture.

Actions Playground : **CRAF L1 A1–9 ; L2 A10–20 ; L3 A21–36 ; L6 A80–106**. Ouvrir en particulier **A1→A2**, **A3→A4**, **A6→A7**, **A8→A9**, **A14→A15→A16→A17→A18**, **A27→A28→A29**, **A91→A94→A99→A104→A105→A106**.
