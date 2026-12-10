# Série 17 — localiser les attentes de WA30 et vérifier la prise

Source `df61125cbbc05a50ab896a0842747e6c99190f7e`. [Run 48560920199](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48560920199/job/149204311581), [ZIP 16412894855](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48560920199/artifacts/16412894855), empreinte vérifiée `sha256:7b7e9aeb02fff67c4487c9c8c066cbed0dbd4212f0b62a62151cdf89a392dbd7`. Les journaux restent dans le ZIP. [Reçu](receipt.json) avec les comparaisons, les bornes de niveau et les préfixes.

Compilation et 56 tests réussis. Rejeux indépendants depuis le niveau 1 avec un seul processus. Commandes, effets, préfixes et budgets identiques à F sur chaque jeu.

| Jeu | Niveaux | Actions | Présence aux moments repérés |
|---|---:|---:|---:|
| WA30 | 9 | 613 | 114/118 |

La présence mesure le contenu disponible. Les verdicts de lecture portent séparément sur Why, Check et Observed. Aucun registre commun activé.

[Revue intégrale](WA30-full-df61125c.md) · [Matrice, antécédents et mesures](WA30-full-df61125c.json.gz). 613 actions et 1 839 décisions par champ, 3,9/5. Le passage de la série 15 à 17 modifie 14 Why et 122 Check. Le contrôle des 121 projections distingue les bords et les cases surveillées. Les gestes A36, A512, A515 et A558 contredisent ces attentes. Chaque écart a été retrouvé dans le retour puis rapproché de la révision suivante.

A558 demandait de contrôler les positions et bords projetés. Il demande maintenant de vérifier l’absence de pièce ligne 4 colonne 13, puis le bord gris foncé ligne 8 colonne 13. A559 traite la présence inattendue d’une pièce à bord noir sur la première case. C’est la première condition qui a échoué.

Prochaine action — au rapprochement, conserver l’hypothèse du Check, puis restituer séparément dans Observed la présence mesurée et le bord de la pièce. Répéter à A512, où seule la couleur de bord contredit la prévision sur le site concerné.
