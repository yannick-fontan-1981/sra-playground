# U783a · Durée d'une obligation et révision de la lecture des matériaux

[Contre-exemple initial](U782-resultats.md) · [Distillation](GSA-distillation-bidirectionnelle.md) · [Filiation](GSA-filiation-specialisation-apprentissage-continu.md)

## Trois hypothèses de développement

1. **L'ouverture peut être intermédiaire.** En cherchant une satisfaction indépendante des acteurs, conserver aussi la première configuration qui ouvre toutes les voies concernées, même avec un acteur sur place. Si la recherche de porteurs autonomes échoue, proposer d'achever le trajet depuis cette configuration. La contrainte peut être interrompue tant que chaque transition et la réalisation conjointe restent possibles. L'intermédiaire sans trajet complet ne donne aucune commande.
2. **Une transformation de surface peut remplacer une ouverture ordinaire.** Si le calcul anticipe une activation et qu'une marque centrale est entourée d'un matériau uniforme, envisager avant le geste deux lectures. Soit le fond ordinaire est exposé, soit le matériau de la bordure s'étend autour de la marque. Vérifier ces pronostics sur les cases lisibles après action. La seconde lecture peut expliquer la transformation d'un passage. Elle ne prouve pas à elle seule qu'il soit franchissable ou qu'une charge puisse y laisser un appui.
3. **Un matériau déjà rencontré peut apparaître à la périphérie.** Retenir en fin d'épisode une couleur de surface vue avant un geste qui prévoyait la consommation d'une charge et la création d'un appui, effets retrouvés dans une observation réelle. Une acquisition au plus par matériau et par épisode. Quand une lecture ultérieure propose précisément ce matériau comme mur de bord et qu'il existe une seule autre matière candidate, reconstruire le terrain sous cette autre hypothèse. Exiger la compatibilité de la population, du sol, des marques et des objets actuels. Les déplacements, trajectoires et buts antérieurs ne sont pas transmis. L'identité des couleurs entre niveaux est une hypothèse locale fragile. Une consommation attendue et démentie peut suspendre la liaison pour les prochaines ouvertures.

Sur le cas SS04 déjà exposé, le premier essai conserve six crédits tout en gardant sept sur SS07. Sur ce dernier, les deux lectures perceptives atteignent le second contact au huitième niveau, sans le résoudre. Les neuf observations de transformation dans six épisodes sont propres à cette partie. Le lecteur reçoit toujours les seuls pixels, menu et budget. Ni le diagnostic, ni le rang, ni la trajectoire du spécialiste n'entrent dans la décision.

## Contrôles

Comparer les quatre combinaisons de correction locale et de réutilisation à durée adaptable (`interim`, `current`, `history`, `model`). `prior` et `stable` imposent la stabilité immédiate, respectivement avant et après révision des lectures. `instant` se contente d'une première satisfaction temporaire. `refuse` conserve le préfixe sans autoriser sa reprise. `paint` prévoit la nouvelle lecture et lui refuse son effet. `paid` reconstitue un terrain sans l'adopter. `local` oublie les matériaux après chaque épisode. `robust` exige une répétition dans deux épisodes. Direct, permutation et premier projet à hypothèses identiques. Les autorisations et budgets de U782 sont conservés.

Distinguer la transformation réellement observée, le premier geste modifié, le nombre de mesures supplémentaires et le crédit. Une abstention retardée n'est pas une victoire. Pour l'interruption, retracer les occupations avant, pendant et après la période de vacance. Le test de persistance hors de la partie demeure réservé aux expériences séparées en C.

```sh
node --test tests/unified/common-support-history.test.mjs
node scripts/unified/material-projects.mjs ../u-lab/U783-matrix model,prior,interim,current,history,stable,direct,permuted,first,instant,refuse,paint,paid,robust,local 4
```