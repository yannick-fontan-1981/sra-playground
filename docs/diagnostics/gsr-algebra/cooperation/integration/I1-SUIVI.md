# I1 seul — mesure dans le joueur natif

Décision de Yannick valable pour tous les lots. Aucune validation sur échantillon, extrapolation, simple chargement ou compteur de présence. Ne pas ouvrir le lot suivant tant qu’il manque une preuve du périmètre annoncé. I2 à I8, y compris I3B, sont suspendus.

I1 reste ouvert. Référence de départ sur la branche de travail, 137 jeux, 923 niveaux déclarés. Deux parcours SIC actifs depuis L1 sur le même SHA, budgets d’origine, un seul worker. Inventorier les familles enregistrées et les modules, même silencieux. Rapprocher les demandes, offres, refus, ticket libéré, commande réelle, retour et crédit. Comparer commandes et observations publiques avec le témoin. Séparer les arrêts du moteur, les interruptions de mesure, les niveaux non atteints et les écarts de trajectoire. Vérifier les témoins historiques et les blocages de chaque groupe. Une attribution de victoire demande une comparaison par retrait. Une famille utilisée au dernier geste ne suffit pas.

## Campagne native sur la version 80da2b328

[Jeux et plafonds](I1-native.csv) · [Inventaire des familles, modules et cohérences](I1-native.json) · [Décisions et témoins compressés](I1-native.json.gz) · [Contrôles à longueur fixée](I1-horizon.json) · [Preuves des préfixes](I1-horizon.json.gz).

La [campagne principale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50565414894) exécute chaque parcours en série depuis L1, SIC actif, un worker, sans réutiliser une victoire enregistrée. Même SHA, graine de palette par jeu et plafonds communs. Les deux bras enregistrent les empreintes des commandes et retours publics. Seul le bras mesuré instrumente le joueur. Les [trois contrôles historiques](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50565649185) fournissent les plafonds de livraison pour HDLE, SS10 et SS11. Leurs six parcours aux plafonds standard restent dans le supplément. Le moteur n’a pas été modifié.

| Groupe | Jeux | Niveaux atteints / déclarés | Crédits | Arrêts naturels |
|---|---:|---:|---:|---:|
| official | 25 | 183 / 183 | 183 | 0 |
| custom | 25 | 150 / 150 | 150 | 0 |
| custom_2 | 25 | 153 / 153 | 153 | 0 |
| custom_3 | 25 | 150 / 150 | 150 | 0 |
| custom_4 | 25 | 103 / 200 | 88 | 15 |
| experimental | 12 | 53 / 87 | 44 | 9 |
| Ensemble | 137 | 792 / 923 | 768 | 24 |

Les 131 niveaux non atteints ne fournissent aucune observation. Les crédits constatés ne mesurent pas un gain propre de GSA. Les 152 reçus historiques concernent 115 jeux. Seul SS09 descend sous son meilleur témoin. Ses trois premiers niveaux conservent les empreintes. À la commande 253, soit le 36e geste de L4, la même famille sic_observed_actor_composition choisit ACTION3 au lieu du clic (36, 27). Le retour immédiat est conforme à sa prédiction et le parcours épuise ensuite ses 141 gestes. Ce premier écart localise le problème sans établir sa cause.

## Ce que mesure le registre

187 familles interrogées sur 187 enregistrées. 1 242 303 consultations, 1 242 301 réponses et deux appels interrompus par l’horloge. 14 073 offres, 14 045 tickets, 23 465 gestes documentés, huit réinitialisations vérifiées. Les retours comportent 20 431 confirmations, 303 contradictions et 2 731 résultats sans verdict binaire, dont les motifs sont ventilés dans unclassifiedReasons. Un verdict absent ne vaut ni confirmation ni contradiction. Les temps par famille couvrent ses appels de proposition terminés, sous instrumentation. Ils ne mesurent pas le coût économisé par retrait.

Les 57 modules sont recensés. 18 sont chargés et 11 entrent dans au moins une fonction nommée de premier niveau. Le compteur ne distingue pas les méthodes internes ni la nécessité causale de chaque fonction. 123 familles pilotent au moins un geste. Les 64 autres n’ont émis aucune offre sur ces parties. Pas d’extrapolation aux capacités du catalogue théorique.

Le compteur relationImpact du moteur considère les 28 cohérences. Sur les 135 rapports stricts disponibles, 26 sont lues et 23 participent à une commande. 495 décisions utilisent une cohérence, 55 sont comparées, 47 déclarées décisives localement. Une décision peut impliquer plusieurs cohérences. Les deux rapports absents après coupure sont examinés séparément à longueur fixée.

## Le cas des interruptions

135 paires reproduisent la trajectoire et l’arrêt complets. DIM3 atteint L4 avec 133 gestes cumulés côté témoin et 136 côté mesure. DIM4 s’arrête à L1 avec 73 et 57 gestes. Les budgets de 90 secondes arrêtent deux consultations de sic_verify_coupled_route. Aucun changement de geste sur les parties communes.

Le [contrôle de conservation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50567052384) fixe le nombre de gestes à la longueur mesurée puis au maximum des deux longueurs. Seul le délai du dernier niveau est multiplié par quatre pour ce diagnostic hors classement. Les deux bras reproduisent les 136 gestes de DIM3 et les 57 puis 73 gestes de DIM4. Le vérificateur confronte aussi les requêtes, offres, propriétaires, tickets et retours aux préfixes d’origine, hors durée de consultation. Aucun nouveau crédit n’est ajouté. Les deux coupures initiales restent visibles. Les opérations interrompues ne disposent pas d’un temps d’exécution complet.

## Lire les preuves

Dans I1-native.json.gz, games contient les 137 paires aux plafonds de livraison. Dans audit.commands, chaque ligne contient dans l’ordre le numéro du geste, le niveau, les références avant et après, la consultation d’origine, son type, le groupe, la sous-question, la famille, la stratégie, le ticket, le rang dans le plan, l’action, le verdict, le motif, le crédit, le choix de l’agenda et son mode. L’association à l’offre se fait par famille et observation lors de l’émission du ticket. Elle conserve la dernière réponse positive correspondante, sans prétendre départager des offres identiques d’une même famille. Un ticket continué conserve sa consultation initiale.
