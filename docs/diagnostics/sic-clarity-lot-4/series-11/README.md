# Série 11 — la place pour passer, la recette suivante et le voisin exclu

Source `6568ecba126890753873a2e692d428cbcb946483`. [Run 48553431672](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553431672/job/149176195524), [ZIP 16409736225](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553431672/artifacts/16409736225), empreinte vérifiée `sha256:ade0338e24ad4fc6e30bd4fae7af844046b9c9f74becc76a8d881e9d7f59883a`. Les journaux restent dans le ZIP. [Reçu](receipt.json) avec les comparaisons, les bornes de niveau et les préfixes.

Compilation et 101 tests réussis. Rejeux indépendants depuis le niveau 1 avec un seul processus. Commandes, effets, préfixes et budgets identiques à F sur chaque jeu.

| Jeu | Niveaux | Actions | Présence aux moments repérés |
|---|---:|---:|---:|
| GABA | 6 | 447 | 54/54 |
| CRAF | 6 | 106 | 33/33 |
| ZIPP | 6 | 101 | 45/45 |

La présence mesure le contenu disponible. Les verdicts de lecture portent séparément sur Why, Check et Observed. Aucun registre commun activé.

## Trois décisions à vérifier dans Playground

- **GABA L6 A356–358**, locales 11–13. « Move the attached group onto the receiving cells at row 9, column 2. » Le groupe s'est séparé. Le Why d'A357 explique « The held tile at row 2, column 2 cannot enter the occupied cell at row 3, column 2 with Down. » Le pion commence par Left, puis peut descendre dans la colonne 1. Right donne également neuf mouvements. Voir la [revue complète](GABA-6568ecba.md).
- **CRAF L6 A91**, locale 12. « A later recipe needs the symbol this operation can produce. » Le composé identifie la recette en (49, 22), puis « A later recipe needs 2 green symbols to produce 1 magenta symbol. » En remontant la route retenue, une seule autre copie verte est disponible. Si les autres sources suffisent, aucune nécessité n'est attribuée à ce produit. [Référence sur les 106 actions](CRAF-full-78666b51.md).
- **ZIPP L1 A1**. « The current passage model rules out the other neighboring clicks. » Le composé explique « The current model requires 1 remaining connection from row 1, column 1 to row 1, column 2. A click at row 2, column 1 would require an additional connection. » Le premier tour impose e:0. Le suivant exclut e:1. La preuve exige des tours antérieurs à l'exclusion. [Référence sur les 101 actions](ZIPP-native-review-f12a6fb9.md).

## Reprise

Pour la série 12, ouvrir PORT A26–27 puis A101–104, S5I5 A194–195 et SC25 A71–77. Vérifier le sens de la traversée, la fraction de tour et la position de la cible concurrente. Ne rattacher les notes qu'aux reçus qui ont servi pour les comparaisons.
