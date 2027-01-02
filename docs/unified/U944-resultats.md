# U944b · Une loi d'échange a besoin des lois de déplacement sur SS18

[Protocole et hypothèses](U944-protocole.md) · [Observation précédente](U942-resultats.md) · [200 parcours](evidence/U944b-mobility.json.gz) · [Calcul](../../scripts/unified/readiness/motion-results.mjs) · [PC8 dans H](U941-resultats.md) · [Suivi](U932-suivi.md)

**L'emploi des lois de mouvement retenues entre niveaux contribue à 33 crédits et cinq fins de jeu dans K prudent sur A+B.** Sans ce droit, K obtient 217 niveaux et 30 jeux. Le retour des déplacements, avec les lois restantes hors échange, rétablit 26 crédits et quatre fins. Le retour supplémentaire des échanges apporte encore sept crédits et une fin. Ces derniers exigent les deux groupes sur SS18. Tous ces crédits appartiennent déjà à la référence expérimentale à 250/270 niveaux et 35/40 jeux.

## Attribution

| Lois dont l'application est permise | Niveaux | Fins | Commandes | Développements | Transitions |
|---|---:|---:|---:|---:|---:|
| Aucune | 217 | 30 | 4 315 | 603 002 | 17 802 964 |
| Autres que déplacement et échange | 217 | 30 | 4 315 | 603 002 | 17 802 964 |
| Autres et échanges | 217 | 30 | 4 299 | 614 464 | 17 797 298 |
| Autres et déplacements | 243 | 34 | 6 004 | 673 954 | 20 999 964 |
| Toutes | 250 | 35 | 6 328 | 710 698 | 22 062 221 |

Les retraits portent sur l'usage de la relation reconnue après sa consultation. Aucun cours, aucun solde initial ou droit de recherche ne change. Les 40 conditions complètes reproduisent gestes et preuves de U938b. Les cinq conditions ont le même premier niveau, y compris les dossiers de décision, sur chaque jeu. Les coûts divergent ensuite dès que l'ensemble des lois prises en compte change. On ne peut pas lire les arrêts plus précoces comme une économie à performance constante. La condition complète consomme 583 recherches de trajets, un maximum de 32 branches et 132,808 s de CPU lecteurs sur cette série.

| Diagnostic | Autres | Avec échange | Avec déplacement | Avec les deux | Première différence de commande sans puis avec application |
|---|---:|---:|---:|---:|---|
| SS02 | 2 | 2 | 8 | 8 | Niveau 3, choix 3, 4 → 1 |
| SS03 | 6 | 6 | 8 | 8 | Niveau 2, choix 2, 1 → 4 |
| SS04 | 8 | 8 | 8 | 8 | Niveau 2, choix 1, 4 → 1 |
| SS05 | 2 | 2 | 8 | 8 | Niveau 3, choix 3, 4 → 1 |
| SS07 | 4 | 4 | 8 | 8 | Niveau 3, choix 2, 5 → 4 |
| SS08 | 4 | 4 | 4 | 4 | Preuves différentes, 182 gestes identiques |
| SS09 | 2 | 2 | 5 | 5 | Niveau 3, choix 21, arrêt → 1 |
| SS10 | 1 | 1 | 6 | 6 | Niveau 2, choix 1, arrêt → sélection |
| SS18 | 1 | 1 | 1 | 8 | Niveau 2, choix 8, 3 → 5 |

Sur SS18, l'échange sans déplacements suffit à retrouver le huitième geste, puis le neuvième sélectionne un autre point. Les deux groupes réunis rétablissent les huit niveaux. L'interaction de réussite vaut 8 − 1 − 1 + 1 = **7 niveaux** et une fin. Les trois hypothèses enregistrées au premier niveau dans le trajet prudent comprennent la permutation mesurée au geste 46. Le retrait sélectif porte sur toute la famille, y compris les épisodes qui suivent. L'action isolée au geste 46 reste à distinguer d'autres effets d'une politique d'échange. Sur SS04 la même capacité économise 17 gestes, de 429 à 412, à résultat constant.

## Fécondité et limite

Hors des deux diagnostics SS18 et SS08, les 26 crédits rétablis se concentrent dans six jeux du groupe SS. Les 31 autres jeux en dehors des neuf lignes du tableau ne présentent aucune modification de trajectoire ou de preuve entre les extrêmes. Il n'y a aucune mémoire transmise d'un jeu à un autre. Le mécanisme de rappel est commun. Les exemples, le choix de la loi parmi les concurrentes, sa correspondance locale et la révision éventuelle naissent dans la partie. Le critère d'admission, le filtrage du domaine et le vocabulaire de lois ont été fournis.

**N1.** Contribution locale d'un ensemble de lois apprise en cours de partie et mesurée par retrait. **N2.** Même moyen de rappel utile sur plusieurs départs, sans transfert d'une mémoire entre jeux. **N3.** Le choix réflexif de la propriété qu'il convient d'apprendre avant de franchir un niveau reste à tester. La réussite sur ces cas ne qualifie ni une acquisition durable après redémarrage ni une nouvelle victoire à l'aveugle.

Le [gel 6b9cdb28e](https://github.com/yannick-fontan-1981/sra-playground/commit/6b9cdb28e3901d38036639308c15aebfaeadb4dd) couvre 25 261 commandes rejouées. D et confirmations restent fermés. Aucune activation au défaut.

~~~sh
node --max-old-space-size=3900 scripts/unified/readiness/motion-results.mjs
~~~
