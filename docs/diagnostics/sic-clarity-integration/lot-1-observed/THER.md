# Observed pour les longueurs de tubes et les marques

Le [lecteur de retour](quota-return.ts) et ses [six tests](quota-return.test.mjs) portent sur les **22 commandes A26 à A47** qui disposent d’un choix de longueur. La [preuve native](../../sic-clarity-lot-1/native-7deb0a6a/THER-source-proof.json.gz) vient de `7deb0a6a133a1f3c46a687d790820b761a2ea9c2`, [run 48574670714](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48574670714). Le lecteur donne 17 observations sur la grille résultante et cinq sur une animation de fin de niveau. Ces 22 propositions restent hors du registre. A1 à A25 relèvent d’autres décisions.

## Ce que montre A47

La première des trois images du retour montre les nouvelles longueurs. Les deux images suivantes concordent. Empreinte SHA-256 de la matrice de l’image 1, sérialisée avec `JSON.stringify` — `d0799fdd12675fc4cdb8f671b2c1c560b1f35b6b07c35a0428084c621c19ed4f`.

Le clic en ligne 4, colonne 5 remplit quatre cases depuis le départ du tube en ligne 2, colonne 4. La cinquième case, ligne 3, colonne 5, reste vide. Les positions du lecteur sont affichées en base 1. Les centres échantillonnés dans la matrice en base 0 sont (43,26), (43,34), (43,42), (51,42) et (51,34). Les quatre premiers passent de la teinte 4 à la teinte 12. Le dernier reste à 4.

| Mesure | Avant | Image 1 | Marques relues sur l’image |
| --- | --- | --- | --- |
| Sept tubes | 0, 2, 1, 3, 1, 3, 0 | 0, 2, 1, 3, 1, 3, 4 | Les six autres longueurs restent identiques |
| Lignes, du haut vers le bas | 3, 3, 1, 2, 1 | 3, 4, 2, 4, 1 | 3, 4, 2, 4, 1 |
| Colonnes, de gauche à droite | 2, 2, 3, 1, 2 | 2, 2, 3, 4, 3 | 2, 2, 3, 4, 3 |

Les groupes de marques des lignes 2, 3 et 4 et des colonnes 4 et 5 changent de teinte, de 10 à 14. Les positions et le nombre des marques sont conservés. Le lecteur dénombre indépendamment **14 cases** sur les tubes, les lignes et les colonnes. La couleur des marques n’entre pas dans la décision de concordance.

> The click at row 4, column 5 filled 4 cells in the empty tube at row 2, column 4. Frame 1 confirmed the predicted lengths of all 7 tubes. All 5 rows and all 5 columns matched their initial marks. The game confirmed level completion.

## Comment vérifier la séparation entre mesure et prédiction

1. Retrouver la grille avec `measureRootedQuotaWithMarkSupport`. Rattacher au choix les marques et les tubes mesurés avant la commande, puis vérifier que le clic vise le centre de la case annoncée. La majorité des cases est déjà remplie avant A28. Retrouver la teinte vide à partir des cases encore vides dans le relevé antérieur et vérifier tous les préfixes avec `measureRootedLengths`.
2. Pour un retour ordinaire, lire la matrice finale. Pour A28, A32, A36, A41 et A47, filtrer le changement de scène avec `completionAnimationOnOldBoard` et exiger un relevé cohérent sur les images conservées. Le lecteur ne choisit aucune image en fonction d’une longueur attendue.
3. Revalider la géométrie et le support de chaque groupe de marques. Recompter les cellules occupées par ligne et par colonne. Conserver les longueurs, positions, teintes, rectangles de marques, identités de supports et indice d’image.
4. Comparer alors au pronostic. Remplacer la longueur prévue de quatre par trois donne toujours quatre cases mesurées. Retirer réellement la quatrième case dans les images donne trois cases mesurées face à quatre prévues, même si le compteur officiel progresse. Une image absente, une marque détériorée, une lacune dans un tube, un clic décalé ou des images incompatibles entraînent l’abstention.

## Raccordement et limites

Sur la branche d’intégration, appeler le lecteur depuis `projectResolutionReasoning` dans `src/sic/resolution-reasoning.ts` avec le choix de préfixe validé, le point effectivement cliqué et les observations rattachées au même reçu. Transmettre les époques natives lors du filtrage. L’interface d’archive fournit seulement les niveaux. Conserver les faits et l’indice de l’image de preuve dans le retour natif. Garder l’hérité si la mesure est ambiguë.

Le lecteur suppose une case vide identifiable avant le geste, un clic au centre, un unique préfixe édité et des marques lisibles. Les 22 cas sont des remplissages de tubes initialement vides. Aucun raccourcissement natif n’est qualifié. La mesure ne démontre ni l’unicité de la solution ni la cause de la fin officielle. Une activation nécessitera une source figée, un contrôle des parcours, budgets et continuité puis une nouvelle lecture des deux formulations dans le résumé intégré.

```sh
D=docs/diagnostics/sic-clarity-integration/lot-1-observed
node --test "$D/quota-return.test.mjs"
node node_modules/typescript/bin/tsc --strict --noUncheckedIndexedAccess --noEmit --allowImportingTsExtensions --target ES2022 --module esnext --moduleResolution bundler --skipLibCheck "$D/quota-return.ts"
```
