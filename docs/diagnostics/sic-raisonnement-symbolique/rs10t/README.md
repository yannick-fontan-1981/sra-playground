# RS-10T · GSR dans 111 jeux

[Campagne GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49545067526) · [Protocole avant mesure](PROTOCOLE.md) · [28 cohérences et 32 principes](BILAN.md) · [111 jeux](jeux.csv) · [720 niveaux](niveaux.csv) · [Contrôles supplémentaires](complements.json) · [Livraison sans double exécution](LIVRAISON.md)

**Le moteur actif conserve les 720 niveaux en 19 532 gestes, soit 26 gestes de moins que [RS-10G](../rs10g/README.md).** Une campagne depuis L1 en 15 min 22 s, 27 lots et 19 travailleurs simultanés au maximum. Le cumul des temps des lots atteint 1 h 58 min 27 s. La référence est relue sur ses traces acquises.

Sur 109 jeux, le parcours est identique. Les deux écarts apparaissent au niveau 2 de [GARE](../rs10s/README.md) et de [SMLP](../rs10m/README.md), avec respectivement un et 25 gestes gagnés. Les deux jeux étaient déjà utilisés en développement. Aucun crédit supplémentaire spontané ne ressort du catalogue complet. L’absence de régression sur les crédits et les gestes ne mesure pas le temps de réflexion, ni une supériorité causale générale.

## Comment une hypothèse change une décision

Une disposition visible peut suffire à proposer une relation. Elle ne prouve ni son effet ni l’utilité d’une action. Sur 11 824 débuts de décision, 3 056 présentent au moins une question à leur source. On observe 27 des 28 cohérences dans cette position sur 75 jeux. Le registre lie 21 cohérences à 438 commandes exécutées sur 21 jeux. Dix-neuf cohérences apparaissent dans les deux ensembles. Pour cinq cohérences avec comparaison intégrée, au moins un retrait change le choix. Sur 43 commandes comparées, 42 changent sous au moins un retrait. Le détail distingue les 54 retraits individuels, dont 53 modifient le choix.

Le [contrôle local](retraits.json) couvre aussi des appels absents de ce registre. Sur 557 situations retenues, 508 reproduisent à la fois la proposition et le critère. Les 49 autres sont exclues de l’attribution. Le retrait isolé d’une question sur la même observation fournit 532 comparaisons couvrant 24 cohérences.

| Effet sur le lecteur isolé | Retraits |
|---|---:|
| Première commande différente | 30 |
| Même première commande, suite différente | 38 |
| Proposition suspendue | 188 |
| Critère seul différent | 7 |
| Aucun écart mesuré | 269 |

Dix cohérences changent au moins une première commande. Vingt changent, raccourcissent ou suspendent au moins une proposition, sur 22 jeux au total. Un autre lecteur peut alors être élu. Ce contrôle ne démontre pas à lui seul un changement du gagnant de l’arbitrage ni un niveau résolu grâce à la question.

**31 des 32 principes** ont une opération commune observée, dont 26 avant la commande et 24 au retour. Compter une consultation ou voir une opération disparaître avec une question ne prouve pas que ce principe a causé la victoire. La mesure ne chiffre pas non plus la part de phrases du Resolution Summary composées à partir de faits.

## Quatre contrôles hors catalogue

| Jeu depuis L1 | Crédits | Gestes par niveau | Portée de la comparaison |
|---|---:|---|---|
| SS10 | 8/8 | 73, 61, 62, 40, 18, 73, 82, 153 | 562 gestes identiques à 09H, une reprise en L4 |
| SS11 | 8/8 | 63, 29, 17, 31, 40, 34, 44, 67 | 325 gestes identiques à 09F |
| PRSM | 6/6 | 4, 4, 4, 4, 5, 5 | 26 gestes identiques à 10L, plafond ramené de 150 à 80 |
| HDLE v4 | 3/8 | 82, 56, 70, puis 240 au L4 | Les 208 gestes des trois crédits correspondent à 10B. Le niveau 4 épuise son budget. |

La première demande HDLE a échoué au chargement avant toute observation. La mesure exploitable a été faite après intégration du moteur de jeu v4 de `main`. Les contrôles supplémentaires utilisent les révisions et les plafonds indiqués dans [le relevé](complements.json). Ils restent séparés des 111.

## Étape suivante

**RS-10U** porte sur C12 et P07. C12 apparaît au retour et accompagne huit commandes, sans ouverture mesurée à la source avant le geste. P07 reste absent des appels communs. Partir des scènes conservées, distinguer le moment où une régularité devient visible et celui où elle autorise une prévision. Vérifier si Inner Voice retient la condition fonctionnelle quand la géométrie change et la retire quand la preuve manque. Comparer au même raisonnement privé de la preuve temporelle. Une parité avec la règle directe suffit si elle permet de déplacer la fonction dans le moteur commun sans perte.

## Vérification

`node docs/diagnostics/sic-raisonnement-symbolique/rs10t/verify.mjs` relit les preuves, les 75 retraits de conditions minimales, les hypothèses rattachées aux observations et les retraits locaux. Les données publiques de synthèse sont dans [resultats.json](resultats.json), [les essais de retrait](retraits.json.gz) et [les écarts](ecarts.json).
