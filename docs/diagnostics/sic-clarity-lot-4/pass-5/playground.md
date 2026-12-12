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

## Préparation de l’intégration

Les [9 551 certificats](certificates/) proviennent de la [qualification en lecture seule](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678889610). Le fichier de sortie d’origine est l’[artefact 16470342416](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678889610/artifacts/16470342416). L’archive téléchargée et le paquet intérieur concordent avec les deux empreintes des [reçus](artifacts.json). Les parties permanentes dans le dépôt évitent de dépendre de sa durée de conservation.

| Position du champ dans le registre | Propositions | Rendu |
|---|---:|---|
| Signature exacte toujours valide | 2 505 | Blanc |
| Signature différente | 2 215 | Orange |
| Aucune signature à cet emplacement | 4 831 | Orange |

Les sept autres emplacements munis d’une signature ne font pas partie des propositions actuelles. Les 4 727 signatures installées restent intactes. Aux 7 046 propositions qui attendent l’intégration s’ajoutent les 2 095 réserves éditoriales, soit 9 141 champs orange visibles.

Depuis ce dossier, exécuter `python3 qualification.py --certificates` pour rétablir le dossier complet et ajouter `--historical` pour les 629 positions. Chaque ligne inclut le texte hérité, le texte candidat, le jeu, le geste, le champ, les empreintes de la ligne et de la clause, les références et la signature proposée. Why et Check sont calculés avant l’ajout du retour. Seul Observed reçoit l’empreinte de l’observation postérieure. Recalculer sur la source d’intégration et examiner tout écart avant admission. Aucun de ces fichiers de diagnostic ne participe au rendu.
