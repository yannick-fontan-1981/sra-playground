# U790b · Une déclaration disponible sur 31 arrêts

[Protocole](U790-protocole.md) · [Gel 564d61578](https://github.com/yannick-fontan-1981/sra-playground/tree/564d6157879628e5b16e7b11b80dd2ce2b31c491) · [Preuves](evidence/U790b-conditions.json.gz)

K préserve sur les 40 départs A+B ses 9 victoires et 78 niveaux. Les 2 265 gestes, les décisions et les révisions correspondent à U786b. Les mesures sont recalculées à chaque rejeu. Au premier gel, la seconde lecture échouait sur une autre représentation des charges. Le second gel traite une absence d’inventaire comme inconnue. Les 40 départs ont été intégralement réexécutés.

La seule émission est SS02. Le geste 3 transforme le support, les gestes 5 et 6 établissent son usage puis sa persistance. Au geste 19, le passage change quand les marques sont occupées. Au 23, l’acteur y entre. Le 24 donne le premier crédit sans image exploitable. L’épisode suivant n’apporte aucune relation de ce type. Au premier refus, la translation reconnue par K concorde avec celle des acquisitions. Elle autorise la proposition d’une hypothèse à tester.

| Situation au crédit | Nombre |
|---|---:|
| Mesure requise absente sur le préfixe | 48 |
| Autre forme d’inventaire | 8 |
| Rôles non liés | 10 |
| Continuité non établie | 3 |
| Preuve insuffisante, SS04 | 3 |
| Lecture de grille ambiguë | 2 |
| Contact absent | 3 |
| Relation conservée | 1 |

Le constat porte sur le filtre choisi. Une abstention ne démontre pas l’absence de la faculté dans le jeu. Il manque encore le test de lecture par H et la mesure d’un effet sur sa décision.

## Coûts observés

Temps ajouté dans la lecture, copie de la trace incluse. Sur 2 187 transitions mesurées ou rejetées, médiane 0,156 ms et p95 0,364 ms. Sur 78 crédits, médiane 0,124 ms et p95 11,301 ms, maximum 13,727 ms. La seconde segmentation rend ce traitement trop coûteux pour la cible de 2 ms. Les 31 déclarations ou abstentions au refus prennent ensemble 5,50 ms. Total des contrôles supplémentaires au crédit, 1 050 tests et 216 170 unités d’examen, au plus 11 branches avec K. Temps CPU des travailleurs 131,18 s, campagne en 43,16 s avec quatre travailleurs. Aucun gain indépendant.

```sh
node scripts/unified/access-disclosures.mjs ../u-lab/U790-declarations model 4
node scripts/unified/access-disclosures-verdict.mjs
node --test tests/unified/common-access-learning.test.mjs tests/unified/common-access-disclosures.test.mjs
```