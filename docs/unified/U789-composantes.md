# U789d · Une commande modifiée sans changement de score

[Prédiction et composition des groupes](U789-retraits.md) · [Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/013011e7a63eca0b7479fe7e31cffd7a35de0107) · [Preuve](evidence/U789d-components.json.gz) · [Origine du test](U789-resultats.md)

**La conservation des inférences et du tableau des familles d'actions récompensées ne suffit pas à expliquer les cinq niveaux récupérés.** Avec chacune des quatre combinaisons de ces deux groupes, le reste de l'état du spécialiste suffit pour récupérer les cinq niveaux et son retrait les perd. L'essai est limité à l'unique cas d'accord intégral. Les dix départs SS02 jouent chacun les deux premiers niveaux avec K. Le processus de secours refait la même expérience sur ses 51 propres décisions, puis la coupure a lieu avant le premier choix sur une nouvelle situation. Tous les retours et budgets du préfixe sont identiques.

| Mémoire des autres groupes | Inférences | Preuves de famille | Niveaux | Premier geste qui diffère du témoin froid | Commande 52 | Commande 96 |
|---|---|---|---:|---:|---:|---:|
| aucune | neuves | neuves | 3 | — | 4 | 2 |
| aucune | retenues | neuves | 3 | — | 4 | 2 |
| aucune | neuves | retenues | 3 | — | 4 | 2 |
| aucune | retenues | retenues | 3 | — | 4 | 2 |
| conservée | neuves | neuves | 8 | 52 | 1 | 1 |
| conservée | retenues | neuves | 8 | 96 | 4 | 1 |
| conservée | neuves | retenues | 8 | 52 | 1 | 1 |
| conservée | retenues | retenues | 8 | 96 | 4 | 1 |

Les deux contrôles supplémentaires conservent le décompte des niveaux et des observations. Le premier choix libre est alors rattaché à la révision 54 au lieu de 1. Garder tout l'apprentissage dans ce cas donne huit niveaux, le retirer en donne trois. Les effets d'interaction de score des deux premiers groupes sont nuls dans les deux contextes. Les décisions changent malgré tout. Les deux trajectoires victorieuses durent 444 gestes, les échecs 190.

**Montée vers le parent.** Le choix d'une méthode et la conservation d'un état nécessaire à la victoire doivent être distingués. Les identités des groupes sont celles des répertoires historiques. Les liens internes éventuels restent à contrôler. **Retour vers le descendant.** En conservant le reste du spécialiste, une reprise avec inférences neuves choisit 1 à la place de 4 au geste 52 et termine aussi le jeu. Le contenu nécessaire reste à isoler. Le test de continuité des rôles examinera la relation entre acteur, objet, lieu d'arrivée, sol et conditions de passage.

Le bilan couvre 3 170 gestes sous quatre travailleurs en 192,47 s. Les processus isolés cumulent entre 26,6 et 105,3 s de CPU par essai selon l'étendue de la partie. Pic observé de 1 530 124 Kio dans ces processus. Le choix différent n'autorise aucune nouvelle comptabilisation de victoire. Au sein d'un même traitement, toutes les comparaisons des témoins avec U789b sont rejouées. Aucun changement d'autorité par défaut.

```sh
node scripts/unified/matched-component-verdict.mjs
node --test tests/unified/common-matched-component.test.mjs
```