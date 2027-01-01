# U767 · Quel coût peut-on réserver à une hypothèse ?

Contre-épreuve C de la [distillation bidirectionnelle](GSA-distillation-bidirectionnelle.md) de [DIM6](distillation/DIM6.md) après [U765](U765-transfert.md) et [U766](U766-suite-commune.md). Aucune source native nouvelle.

## Avant le tirage

Le [générateur](../../scripts/unified/guarantee-draw.mjs), [l'examinateur](../../scripts/unified/guarantee-challenge.mjs), les vingt [conditions](../../scripts/unified/guarantee-trials.mjs) et ce texte sont gelés ensemble. Un seul tirage à partir du SHA U767a complet après publication. L'empreinte des 125 modules doit égaler celle de U766a dans les archives avant toute création de situation. Aucun entraînement, rappel d'exemple ou cache entre épisodes. Les essais se font chacun dans un processus distinct par condition. M0 est fixe. Aucun retour vers les pilotes antérieurs, les sources ou le jury.

Trois familles de 24 bases. La première met deux passages en concurrence. Les places devant changer de contenu ne peuvent communiquer qu'en passant par l'une de deux positions protégées. Des opérations sur les autres positions offrent des détours. Horizon trois pour les indices pairs et quatre pour les impairs. La deuxième impose des cycles de quatre à six éléments dont au moins un cycle de cinq, sans échange par paire. La troisième mélange plusieurs arités, avec au moins un cycle de cinq, un passage court évitant les positions protégées et sept à dix commandes. Les deux dernières familles ont une ou deux positions marquées et un horizon de trois à huit gestes. L'état demandé y résulte d'une marche ignorant les obligations. Une cible identique au départ et un site marqué vide aux extrémités sont exclus avant évaluation.

Les répétitions exactes de U765 et du tirage courant sont écartées par la signature du problème, indépendamment de la solvabilité, du budget, du nom des couleurs, des sites, de l'ordre des commandes et de l'origine des cycles. Le recouvrement des topologies et la proximité de la première famille avec l'exemple de développement doivent être rapportés séparément. Aucune sélection selon une réussite ou un score. Les cas impossibles restent inclus.

Pour chaque base, croiser toutes les portées applicables à chaque position, trois ou neuf configurations. Deux dessins par configuration selon le protocole précédent. Les mêmes gestes doivent être choisis avant toute différence observable. Le budget est constant entre les règles de la même base. Les seules entrées du modèle sont l'image, le menu du clic et le temps restant en gestes, puis le résultat public. L'interface visuelle et les principes physiques du monde synthétique sont identiques à U765. On teste des structures inédites dans ce langage, sans prétendre découvrir un langage graphique nouveau.

## Prévisions et échecs possibles

- Sous délai trois, plusieurs mondes permettent le trajet isolément et demandent pourtant des premiers gestes incompatibles. La borne commune doit être inférieure à la somme des cas réalisables dans cette strate. Avec un geste de plus, la réaction à la première tentative peut rendre le second passage utile. Vérifier ces deux prédictions en calcul indépendant.
- Une suite commune courte doit éviter des essais superflus quand un même ordre reste acceptable. L'hypothèse principale est un gain net sur les paires d'apparences face à U765. Une égalité en score ou un surcoût restent des résultats à publier. Au moins une base présentant une perte sera détaillée si elle existe.
- Quand les obligations sont contradictoires, il doit rester possible de poser une question par l'action. Comparer les deux ajouts séparément, ensemble et sans la réservation. Distinguer le retrait du calcul, la vérification passive et le calcul direct doté des mêmes hypothèses. Un gain qui persiste sans révision ne prouve pas l'acquisition d'une règle.
- Comparer à la meilleure suite individuelle, à son contrôle avec extrémités, à la règle ponctuelle, au classement de la première suite validée et à l'absence de condition personnelle. Un mécanisme plus complexe qui gagne seulement sur le comparateur antérieur ne justifie pas une préférence générale.

## Mesures et arrêt

Critère principal par famille et au total, nombre de couples base et loi réussis sous les deux apparences. Donner séparément les gains et pertes par couple et par base, les crédits sous chaque présentation, la limite publique par rapport aux possibilités physiques et le nombre de cas complets. Vérifier toute commande en rejeu, les interruptions et le respect des observations communes. Les limites d'effort et de décision de U765 restent inchangées. Arrêt au crédit, à l'absence d'action ou au terme du budget. Publier les abstentions, coûts et interventions sans gains. Une fois examinés, tous ces cas deviennent du développement. Pas de seconde graine pour réparer une perte.

```sh
node scripts/unified/guarantee-challenge.mjs --draw ../u-lab/U767-challenge.json.gz
node scripts/unified/guarantee-challenge.mjs ../u-lab/U767-challenge.json.gz
```
