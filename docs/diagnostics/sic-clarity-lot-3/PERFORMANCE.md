# Parcours et temps mesurés sur les neuf jeux repris

La référence F et les derniers rejeux de chaque jeu utilisent les mêmes plafonds par niveau. Les durées viennent de la somme des temps comptés par le jeu (`scoredMs`). Chaque ligne est une mesure sur son propre runner. Une hausse mérite un contrôle à charge comparable avant d’en attribuer la cause à la composition du texte.

Le rejeu précédent est la dernière série archivée du même jeu avant la source de la ligne. Les trois temps sont en secondes. Le dernier pourcentage indique la plus forte fraction du budget temporel utilisée par un niveau du dernier rejeu.

| Jeu | Série | Niveaux | Gestes | F | Rejeu précédent | Dernier | Pic |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| POLA | [14](series-14-manifest.json) | 6 | 40 | 9,61 | 9,50 (11) | 9,83 | L6 · 41,52 % |
| SMLP | [14](series-14-manifest.json) | 6 | 59 | 41,31 | 54,99 (12) | 42,96 | L6 · 43,43 % |
| SS01 | [16](series-16-manifest.json) | 8 | 444 | 97,50 | 114,10 (14) | 114,36 | L5 · 17,84 % |
| SS05 | [16](series-16-manifest.json) | 8 | 393 | 52,23 | 48,87 (12) | 44,17 | L8 · 8,61 % |
| STCK | [11](series-11-manifest.json) | 6 | 52 | 16,58 | 22,97 (7aa72b) | 17,21 | L6 · 39,26 % |
| SU15 | [15](series-15-manifest.json) | 9 | 122 | 39,48 | 44,00 (12) | 37,01 | L8 · 33,49 % |
| SYME | [13](series-13-manifest.json) | 6 | 78 | 17,94 | 25,34 (10) | 18,84 | L6 · 6,59 % |
| TN36 | [16](series-16-manifest.json) | 7 | 138 | 21,73 | 23,14 (13) | 24,91 | L7 · 45,61 % |
| WEAV | [08](series-08-manifest.json) | 6 | 199 | 60,71 | 85,01 (e88dfd) | 65,89 | L6 · 63,09 % |

Les issues, parcours, actions, récupérations et budgets correspondent à F sur ces sources. Les chronologies gardent les empreintes des états publics. Les 199 gestes de WEAV et les 235 images concordent avec la série 07. La durée à elle seule ne prouve aucune continuité. Les reçus de continuité ont leur propre [contrat](verify-continuity.py).

## Coût isolé du contrôle de contact

Sur SS01, le passage de 14 à 16 représente 0,26 s de plus sur deux rejeux, chacun sur son runner. Le [test de composition](measure-contact-checks.mjs) reprend les 284 décisions concernées et exige exactement les mêmes 34 096 caractères anglais que l’archive. En local sous Node 24.22.3, après échauffement, la médiane des 101 séries de 284 phrases est de 0,54 ms et le 95e centile de 0,78 ms. Les contrôles de faits et le rendu de la phrase sont chronométrés ensemble.

Ce temps exclut la recherche d’un trajet, le jeu, l’enregistrement des preuves et l’affichage. Il ne mesure pas le surcoût total de SIC et ne permet pas d’attribuer la différence avec F à une cause précise. Pour refaire ce contrôle, lancer `node docs/diagnostics/sic-clarity-lot-3/measure-contact-checks.mjs` sur la source du lot contenant les reçus de 16.
