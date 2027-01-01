# U796b · Dix parties laissées à K, 40 terminées dans le relais

[Protocole gelé](U796-protocole.md) · [Code e93a0552e](https://github.com/yannick-fontan-1981/sra-playground/tree/e93a0552e39fbc89f941c03051ccedd15dc6efee) · [200 parcours et contrôles](evidence/U796b-initiative.json.gz) · [SS02](distillation/SS02.md) · [Registre](distillation/registre.md)

**K gagne seul dix jeux, 84 niveaux sur 270. Le relais F9 termine les 40 jeux ouverts.** Il confie 68 crédits à K et 202 à H. Les 16 autres niveaux que K savait gagner isolément sont des débuts de parties qu’il ne termine pas. Le relais renonce à les lui confier. Aucun palmarès n’est obtenu par sélection a posteriori des meilleures suites. Le périmètre est celui des 40 départs de développement admis. Aucun nouveau jeu à l’aveugle.

## Essais depuis le premier écran

| Politique | Jeux | Niveaux | Niveaux K | Niveaux H | Gestes K | Gestes H | Total | Undo | Reset |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| H intact U722b | 40 | 270 | 0 | 270 | 0 | 7 078 | 7 078 | 3 | 0 |
| K isolé U795b | 10 | 84 | 84 | 0 | 2 716 | 0 | 2 716 | 0 | 0 |
| Cession initiale U787 avec le K courant | 40 | 270 | 60 | 210 | 1 424 | 5 676 | 7 100 | 3 | 0 |
| Sans filtre sur le projet proposé | 36 | 253 | 84 | 169 | 2 716 | 3 907 | 6 623 | 18 | 1 |
| Indépendance seule | 39 | 262 | 68 | 194 | 1 942 | 4 798 | 6 740 | 3 | 0 |
| Test immédiat seul | 39 | 268 | 74 | 194 | 2 207 | 4 924 | 7 131 | 3 | 0 |
| Deux conditions, F9 | 40 | 270 | 68 | 202 | 1 926 | 5 232 | 7 158 | 3 | 0 |

Les cinq nouveaux bras totalisent 34 752 gestes vérifiés, 1 126,3 s de campagne sous quatre travailleurs. Sur A, le bras conjoint donne 10/10 jeux et 80/80 niveaux dont 16 par K. Sur B il donne 30/30 et 190/190 dont 52 par K. Les pertes des trois témoins incomplets surviennent toutes dans A. Deux bras atteignent 270 sans aucune perte par jeu. Le coût de la responsabilité supplémentaire est de 58 commandes face à la règle antérieure et 80 face à H.

Sur 40 départs, K fait 17 offres. Le bras conjoint en décline six dès le départ. H joue intégralement 29 parties, K en joue dix. Sur SS10, les cinq premiers gestes sont ceux de K et les 619 suivants sont ceux de H. Tous les crédits de cette partie reviennent à H. L’examinateur a comparé chaque décision de K jusqu’à la cession à son calcul isolé. Quand H intervient avant tout mouvement, ses questions, décisions, engagements de mémoire et commandes sont ceux du témoin intact. Une reprise tardive ne rembourse ni les gestes ni l’état de départ. Aucun indicateur de jeu ne détermine l’autorité.

## Première différence et recouvrement

Sur SS02, l’auteur change dès la première offre. La première différence visible arrive au geste 52, commande 1 de K au lieu de 4 de H. K termine en 502 gestes contre 444 pour H. C’est le seul changement d’auteur et de trajectoire de F9 face au relais U787. Les 39 autres parties gardent leur déroulement. Le critère avait été préparé sur des commandes exposées.

| Cas | Critère absent | Premier écart face à la cession | Résultat | F9 |
|---|---|---|---:|---:|
| SS03 | Occasion immédiate de mesure | Geste 1, 4 au lieu de 1 | 0/8 | 8/8 |
| SS05 | Indépendance apparente | Geste 2, 4 au lieu de 1 | 6/8 | 8/8 |
| SS04 | Les deux | Geste 1, 4 au lieu de 1 | 6/8 | 8/8 |
| SS08 | Les deux | Geste 1, 1 au lieu de 4 | 3/8 | 8/8 |

Le socle pour les deux filtres est l’acceptation de l’offre jusqu’à la première abstention. L’indépendance seule protège neuf niveaux et le test immédiat seul en protège quinze. Ensemble ils en protègent 17. Interaction en niveaux, 270 − 262 − 268 + 253 = −7. En parties, 40 − 39 − 39 + 36 = −2. Les filtres se recouvrent sur deux cas et se complètent sur deux autres. Il n’y a ni gain supérieur à la somme ni nouvelle victoire due à une coopération dans une même partie. La règle de cession plus restrictive de U787 conserve aussi les 270 niveaux.

## Coûts et limite

Pour F9, les 40 calculs de cession prennent 1,08 ms au total, médiane 0,016 ms, p95 0,070 ms et maximum 0,205 ms. Ils utilisent les projets déjà produits. Ces chiffres excluent la construction des projets. Avec les lectures de K, y compris pendant les commandes de H, le compteur atteint 1 571 804 développements, 19 452 791 unités de transition et 111 637 tests, maximum 29 branches. La seule ouverture cumule 80 472 développements sur 40 parties. Le coût de ces consultations reste significatif.

Le temps du parcours natif par partie, hors contrôles ultérieurs, a une médiane de 6,48 s, un p95 de 64,46 s et une pointe de 86,32 s pour F9. Le compteur CPU des travailleurs totalise 335,39 s et celui du délégué tardif 88,42 s. Le compteur historique séparé est de 475,99 s. Ne pas sommer des mesures dont les phases se recouvrent. Maximum des travailleurs 1 697 732 Kio. Les séries sont concurrentes. Aucun gain de temps global établi.

La présomption d’indépendance provient du dernier état prévu. Le test immédiat provient des dates prévues de confrontation. Ces deux indices sont programmés. Ils ne garantissent pas que le premier geste laisse une solution après une réfutation. L’essai suivant doit départager une perte récupérable et une dépense irréversible avant que le modèle ne s’engage. Aucune promotion ou modification du pilote d’usage.

```sh
node scripts/unified/initiative-relay-verdict.mjs
node --test tests/unified/common-initiative-relay.test.mjs tests/unified/common-initiative.test.mjs tests/unified/common-commitment-window.test.mjs tests/unified/common-receiving-seal.test.mjs
node scripts/unified/distillation-register.mjs
```
