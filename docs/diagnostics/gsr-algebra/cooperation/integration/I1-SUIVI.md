# I1 — mesure dans le joueur natif

**Mise à jour** — Yannick a autorisé [I2 seul](I2-SUIVI.md) après ce bilan. La règle de couverture complète reste applicable.

Décision de Yannick valable pour tous les lots. Aucune validation sur échantillon, extrapolation, simple chargement ou compteur de présence. Ne pas ouvrir le lot suivant tant qu’il manque une preuve du périmètre annoncé. Au moment de cette campagne, I2 à I8 étaient suspendus.

**Bilan I1 — la mesure couvre les 137 jeux, les 23 465 gestes réellement exécutés et les 277 couples jeu–famille ayant piloté une commande.** [Vérification finale](I1-check.json) · [923 niveaux](I1-native.csv) · [277 retraits](I1-retraits.csv) · [Détail des comparaisons](I1-effects.json). Aucune reprise automatique du lot suivant. L’identité chronométrée complète est vérifiée sur 135 jeux. Pour les deux autres, la conservation des gestes est vérifiée à longueur égale. Aucun résultat ne couvre les niveaux non atteints ou l’effet causal d’un module isolé.

### Périmètre de mesure

Référence de départ sur la branche de travail, 137 jeux, 923 niveaux déclarés. Deux parcours SIC actifs depuis L1 sur le même SHA, budgets d’origine, un seul worker. Inventorier les familles enregistrées et les modules, même silencieux. Rapprocher les demandes, offres, refus, ticket libéré, commande réelle, retour et crédit. Comparer commandes et observations publiques avec le témoin. Séparer les arrêts du moteur, les interruptions de mesure, les niveaux non atteints et les écarts de trajectoire. Vérifier les témoins historiques et les blocages de chaque groupe. Une attribution de victoire demande une comparaison par retrait. Une famille utilisée au dernier geste ne suffit pas.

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

## Contribution mesurée par retrait

Les [84 premiers retraits](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50566396702) et [193 suivants](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50567162354) couvrent chacune des 123 familles ayant joué, dans chacun des jeux où elle a piloté une commande. L’expérience neutralise ses offres après calcul dès L1. Elle ne supprime ni les consultations ni leurs coûts. Le vérificateur exige une offre effectivement écartée, la même ouverture, les mêmes budgets, les mêmes observations à commandes communes et aucune commande pilotée par la famille retirée.

- 244 retraits changent une commande à position comparable. Deux raccourcissent uniquement la suite et 31 conservent exactement la suite.
- 104 font perdre au moins un niveau sur le parcours, répartis entre 75 familles et 92 jeux. 173 conservent le score, aucun ne l’augmente. À score égal, le retrait coûte des gestes dans 31 cas et en économise dans 59. Les champs faster et slower concernent le nombre de commandes.
- 24 comparaisons comportent une limite temporelle dont 16 avec perte de score. En les isolant, il reste 88 pertes et 165 égalités. Un arrêt ne démontre pas l’impossibilité de gagner. La perte d’un premier niveau peut rendre toute la suite inaccessible. Les différences ne sont pas additives.
- LF52 passe de 10 à 0 sans sic_compose_visible_reductions. LS20 conserve ses 393 gestes et ses 7 niveaux sans sic_public_input_exploration. Sans sic_verify_coupled_route, DIMS, DIM2, DIM3, DIM5 et DIM6 passent respectivement de 1, 2, 3, 2 et 3 à zéro. DIM3 et DIM5 comportent une coupure temporelle. Ce résultat concerne une famille SIC entière. Il n’isole pas l’apport des fonctions GSA utilisées par cette famille.

Sur DIM4, trois tentatives sans sic_test_observed_compositions expirent aux gestes 47, 46 et 47 avant la première offre. Leurs préfixes sont intégralement conservés dans la comparaison et ces tentatives figurent dans censored. Le [premier retrait effectif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50569259737) change le geste 48 sans changer le score. Un [contrôle indépendant à longueur fixée](I1-fixed.json) sur 57 gestes confirme le changement. Aucune tentative avec offre retirée n’a été remplacée.

Les [horaires GitHub](I1-actions.json) couvrent neuf exécutions, 140 lots de rejeu, 44 min 27 s entre le lancement et le dernier contrôle, 20 lots simultanés au maximum et 9 h 29 min 35 s cumulées dans les niveaux. Le contrôle local de GORI ajoute 27,9 s hors campagne.

## Lire les preuves

Dans I1-native.json.gz, games contient les 137 paires aux plafonds de livraison. Dans audit.commands, chaque ligne contient dans l’ordre le numéro du geste, le niveau, les références avant et après, la consultation d’origine, son type, le groupe, la sous-question, la famille, la stratégie, le ticket, le rang dans le plan, l’action, le verdict, le motif, le crédit, le choix de l’agenda et son mode. L’association à l’offre se fait par famille et observation lors de l’émission du ticket. Elle conserve la dernière réponse positive correspondante, sans prétendre départager des offres identiques d’une même famille. Un ticket continué conserve sa consultation initiale.

Sur GORI, trois commandes avaient chacune deux offres de la même famille sur la même observation. Le [rejeu local ciblé](i1-offers.mjs) utilise une WeakMap pour suivre le tableau des actions jusqu’à la sélection. [Les trois choix](I1-offers.json) sont les consultations 2 165, 4 138 et 4 386 aux gestes 34, 42 et 43. Le [contrôle](i1-bind.mjs) exige l’égalité des 46 commandes et de toute la suite des événements du rejeu Linux et du contrôle local, sauf le temps de consultation. Le joueur et les scripts de rejeu sont inchangés entre les versions.

## Reproduction

Depuis la racine du dépôt sous Node 24, lancer les commandes suivantes. La dernière échoue si une association requise manque, si une comparaison est invalide ou si un groupe n’a ni arrêt naturel ni arrêt de contrôle. Pour les quatre groupes sans arrêt naturel, les arrêts provoqués restent identifiés comme tels.

```sh
lab=docs/diagnostics/gsr-algebra/cooperation/integration
node --test "$lab/i1-review.test.mjs"
node "$lab/i1-check.mjs"
```

Pour reprendre les contrôles bruts, télécharger les artefacts des campagnes en conservant leurs sous-répertoires par lot. Placer les deux séries natives dans raw, les retraits dans drops et les contrôles de durée dans horizon. Les fichiers locaux native.br et withdrawals.br peuvent aussi être extraits avec i1-evidence.mjs unpack vers deux dossiers neufs. Les journaux légers et les empreintes sont conservés dans le dépôt. Créer diagnostic avant de lancer ces commandes. Le premier vérificateur est volontairement strict sur les arrêts naturels et l’égalité chronométrée. Il écrit son diagnostic et sort avec le code 1 pour les quatre groupes sans arrêt et les deux coupures. Les deux autres apportent les contrôles expérimentaux séparés. Les sorties supplémentaires vont dans un répertoire de diagnostic distinct.

```sh
node "$lab/i1-review.mjs" raw diagnostic/I1-native
node "$lab/i1-horizon.mjs" raw horizon diagnostic/I1-horizon
node "$lab/i1-effects.mjs" raw drops diagnostic/I1-effects
```

Le plan de chaque vague reste disponible dans son commit de lancement. Le dernier fichier i1-withdraw-plan.json ne représente que la dernière reprise. L’ensemble attendu est recalculé à partir des tickets du catalogue, jamais à partir de ce fichier. Les diagnostics locaux du dépôt sont rejouables sans accès réseau avec les preuves compactes par i1-check.mjs. Les sorties complètes de GitHub sont soumises à l’expiration des artefacts.
