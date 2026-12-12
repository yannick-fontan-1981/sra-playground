# Les couleurs dans Playground

[Lecture Chromium des deux journaux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48656850666) · [États par champ](viewer.json) · [Décisions de revue](decisions.json) · [Rejeu et images](receipts.json)

Les deux campagnes ont été affichées avec la même version du panneau du lot 4. Les journaux proviennent de deux SHA distincts. La vérification couvre chaque page de la vue chronologique, le libellé de chacun des trois champs et la couleur calculée. Le site hébergé n’a pas été modifié.

Les triplets suivent l’ordre Why / Check / Observed. « Registre » compte les signatures présentes pour chaque jeu. « Avant » et « Après » comptent les blancs effectivement rendus en rejouant les journaux natifs dans le panneau. « Proposés » compte les décisions de lecture retenues pour la prochaine intégration.

| Jeu | Registre | Avant | Après | Blanc → orange | Orange → blanc | Proposés |
|---|---|---|---|---:|---:|---|
| AS66 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 | 18 / 58 / 43 |
| LS19 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 | 96 / 316 / 282 |
| SS02 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 | 306 / 541 / 295 |
| GRIL | 31 / 48 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 | 55 / 69 / 59 |
| WA30 | 517 / 592 / 6 | 517 / 592 / 0 | 399 / 473 / 0 | 237 | 0 | 520 / 595 / 419 |
| SKBN | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 | 108 / 109 / 102 |
| SERI | 7 / 49 / 12 | 0 / 28 / 12 | 0 / 0 / 0 | 40 | 0 | 25 / 49 / 33 |
| GARE | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 | 38 / 39 / 40 |
| SC25 | 151 / 151 / 0 | 151 / 151 / 0 | 151 / 151 / 0 | 0 | 0 | 151 / 153 / 89 |
| PIPE | 12 / 83 / 0 | 6 / 6 / 0 | 6 / 6 / 0 | 0 | 0 | 83 / 84 / 83 |
| GABA | 219 / 447 / 2 | 219 / 445 / 0 | 219 / 445 / 0 | 0 | 0 | 220 / 447 / 441 |
| CN04 | 215 / 222 / 0 | 215 / 222 / 0 | 203 / 210 / 0 | 24 | 0 | 215 / 222 / 198 |
| HPDL | 35 / 38 / 0 | 6 / 6 / 0 | 6 / 6 / 0 | 0 | 0 | 54 / 54 / 48 |
| TICT | 51 / 54 / 0 | 51 / 54 / 0 | 51 / 54 / 0 | 0 | 0 | 55 / 54 / 49 |
| CRAF | 106 / 106 / 0 | 100 / 100 / 0 | 83 / 83 / 0 | 34 | 0 | 106 / 106 / 105 |
| S5I5 | 252 / 252 / 3 | 184 / 184 / 3 | 137 / 137 / 3 | 94 | 0 | 252 / 252 / 205 |
| FOGW | 167 / 167 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 | 167 / 167 / 99 |
| MIND | 93 / 93 / 0 | 1 / 1 / 0 | 1 / 1 / 0 | 0 | 0 | 93 / 93 / 93 |
| ZIPP | 100 / 100 / 0 | 100 / 100 / 0 | 0 / 0 / 0 | 200 | 0 | 101 / 100 / 100 |
| HANO | 60 / 60 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 0 | 0 | 60 / 60 / 60 |
| PORT | 110 / 116 / 0 | 110 / 110 / 0 | 110 / 110 / 0 | 0 | 0 | 116 / 116 / 110 |
| **Total** | 2126 / 2578 / 23 | 1660 / 1999 / 15 | 1366 / 1676 / 3 | 629 | 0 | 2839 / 3684 / 2953 |

Le nombre de champs effectivement blancs passe de **3674 à 3045** sur les 11 646 champs. Les contrôles d’admission dépendent de la décision, de ses preuves et des formulations en présence. Modifier la décision composée peut invalider une ancienne signature même quand la phrase visible d’un autre canal reste identique. Le lot conserve le registre de main. L’intégration commune doit décider quelles signatures réexaminer avant toute publication.

## Contrôles ciblés

Le rejeu a ouvert 347 actions distinctes dans la vue complète. Huit liens primaires de GRIL et PIPE ont été suivis jusqu’aux observations qu’ils citent. Les réouvertures portent le total à 355 visites, 1 065 lectures de champ et 1 054 images contrôlées. Les vérifications portent sur le texte, la couleur, le niveau et la ligne active ainsi que sur les pixels des images. Le second contrôle, exhaustif, parcourt les champs des 3 882 gestes de chaque campagne. Les images hors échantillon n’ont pas été comparées individuellement.

Dans [viewer.json](viewer.json), chaque groupe de trois caractères représente un geste. 1 signifie blanc, 0 signifie orange. Les textes orange sont accompagnés de « Prewritten explanation ». Pour retrouver les décisions éditoriales, appliquer les ajouts et retraits de [decisions.json](decisions.json) aux listes de [la passe précédente](../pass-3/index.json).
