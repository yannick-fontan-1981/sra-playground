# Couleurs réellement affichées dans Playground

Le navigateur parcourt chaque page du résumé natif. Il vérifie le libellé « Prewritten explanation » et la couleur calculée. Les blancs et orange sont ceux de la branche au gel. Le site hébergé n’a pas été publié.

| Jeu | Signatures | Blanc avant | Blanc après | Orange affiché | Perte, texte modifié | Perte, texte identique | Récupérés | Proposés encore orange |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| AS66 | 0 | 0 | 0 | 483 | 0 | 0 | 0 | 149 |
| SS02 | 0 | 0 | 0 | 1638 | 0 | 0 | 0 | 1150 |
| LS19 | 0 | 0 | 0 | 996 | 0 | 0 | 0 | 699 |
| WA30 | 1115 | 872 | 528 | 1311 | 136 | 208 | 0 | 1008 |
| GABA | 668 | 664 | 664 | 677 | 0 | 0 | 0 | 445 |
| GRIL | 79 | 0 | 0 | 222 | 0 | 0 | 0 | 184 |
| GARE | 0 | 0 | 0 | 168 | 0 | 0 | 0 | 119 |
| SC25 | 302 | 302 | 302 | 157 | 0 | 0 | 0 | 93 |
| SKBN | 0 | 0 | 0 | 327 | 0 | 0 | 0 | 319 |
| SERI | 68 | 0 | 0 | 162 | 0 | 0 | 0 | 131 |
| PIPE | 95 | 12 | 0 | 252 | 6 | 6 | 0 | 250 |
| HPDL | 73 | 12 | 12 | 150 | 0 | 0 | 0 | 144 |
| TICT | 105 | 105 | 105 | 69 | 0 | 0 | 0 | 53 |
| CN04 | 437 | 413 | 413 | 307 | 0 | 0 | 0 | 222 |
| CRAF | 212 | 166 | 114 | 204 | 26 | 26 | 0 | 203 |
| S5I5 | 507 | 277 | 273 | 483 | 2 | 2 | 0 | 436 |
| ZIPP | 200 | 0 | 0 | 303 | 0 | 0 | 0 | 301 |
| FOGW | 334 | 0 | 0 | 519 | 0 | 0 | 0 | 433 |
| MIND | 186 | 2 | 2 | 277 | 0 | 0 | 0 | 277 |
| HANO | 120 | 0 | 0 | 180 | 0 | 0 | 0 | 180 |
| PORT | 226 | 220 | 92 | 256 | 64 | 64 | 0 | 250 |

Parmi les 629 pertes suivies depuis la passe 4, 0 ont retrouvé une correspondance et 629 restent orange. Les 323 textes alors inchangés ne bénéficient d’aucune dispense. Sur cette campagne, 234 pertes ont un texte modifié et 306 un texte identique. Le calcul de la signature inclut le choix entier, la clause, le texte et son héritage. Un Check peut donc changer de statut lorsque le Why de la même décision est corrigé.

Le [détail par geste](summary.json) sépare les pertes historiques des nouvelles pertes. Les listes sont dans l’ordre Why, Check, Observed. La commande `python3 qualification.py --historical` rétablit les couples anglais correspondants.
