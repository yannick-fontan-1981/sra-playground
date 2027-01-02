# U920b · Ce que change la conservation d'une possibilité d'agir

[Protocole](U920-protocole.md) · [Fiche SS10, deux sens et trois niveaux](distillation/SS10.md) · [Registre](distillation/registre.md) · [Précédent](U917-resultats.md) · [Filiation Pico](U918-pico.md) · [Circonstances](U915-circonstances.md)

**Sur les 40 départs autorisés A+B, K instruit gagne 248 niveaux sur 270 et termine 35 jeux.** Deux crédits supplémentaires sur SS10, aucune trajectoire changée sur les 39 autres. Ce sont des résultats de développement. Les dix autres essais de retrait ciblés ont aussi été ouverts en mise au point. Le jury et les confirmations restent fermés. Ni promotion ni estimation du panel à partir du sous-ensemble.

## Le premier geste qui change

Les deux savoirs sont enseignés. L'examen de H, des comportements ouverts de K et de leurs limites a servi à construire les relations et les tests. L'élève a reçu 67 clauses générales, le calcul des hypothèses, les mécanismes de projection et le même budget. Aucun accès aux choix ou aux traces de H, aucun nom de jeu ni niveau dans l'entrée. L'apport propre de K est l'instanciation des fonctions, l'élimination d'une hypothèse par une observation et la recherche du trajet dans ces circonstances.

| Geste global sur SS10 | Prévision ou besoin | Retour et effet |
|---|---|---|
| 199 | Deux distributions associent les porteurs locaux 144 et 164, ou 144 et 185. La sélection de 164 prévoit le contrôle de 164 ou son maintien sur 144. | Il reste à 144. La deuxième attribution survit. Ce clic était déjà choisi par le témoin. |
| 200 | L'image 164 peut être engendrée par 185 via 184. K demande la sélection du porteur supposé au lieu de la direction 2. | Le contrôle se déplace effectivement vers 185. Premier changement de commande. |
| 201–202 | Mesurer le contact puis chercher un trajet. | Le calcul trouve un conflit entre une issue prolongeable et des contacts dangereux. Première différence de dépense face au retrait de protection. |
| 204 | Préserver une suite dans les hypothèses encore compatibles. | Première divergence avec le calcul de risque seulement observé. Commande 1 à la place de 5. |
| 207 | Dans le bras qui ignore ce conflit, quatre des cinq lois envisagent une perte. | Ce bras termine en échec. Dans le bras complet, crédit au geste 242, puis au 264. |

Les indices sont ceux d'une représentation locale construite par K. Le geste 207 du témoin n'est pas réinterprété comme une observation du traitement. Chacun possède son propre parcours. Le cinquième crédit est accessible grâce à la résolution du quatrième. On ne peut pas en déduire un second effet causal indépendant.

## Deux retraits croisés

| Attribution | Préservation | Niveaux SS10 | Commandes | Issue au quatrième |
|---|---|---:|---:|---|
| Non | Non | 3 | 211 | Arrêt sans projet après 13 gestes |
| Oui | Non | 3 | 207 | Perte terminale après 9 gestes |
| Non | Oui | 3 | 211 | Même trajet que le premier bras |
| Oui | Oui | 5 | 340 | Crédit après 44 gestes |

Interaction sur les crédits **5 − 3 − 3 + 3 = 2**. Sur les jeux terminés, zéro. Les dix autres départs n'ont aucune interaction de score. Le premier échec évité est localisé, aucune promesse de sûreté universelle.

- Calculer les avertissements sans leur donner effet reproduit exactement la perte terminale. Garder une nouvelle attribution en observation seule ramène le score à 3.
- Retirer la demande de confirmation du porteur donne 3 niveaux avec ou sans protection. Au quatrième départ, la première recherche substantielle utilise 28 888 ou 34 475 développements suivant la présence de la protection, contre 1 479 pour les deux clauses actives avec confirmation, 3 490 avec confirmation seule. La première recherche est celle qui dépasse 50 développements. Les deux bras sans confirmation consomment 299 809 et 299 987 arêtes sur 300 000.
- Ordre inversé, application directe, appariement à plat et retrait de la transmission de rôle conservent les onze parcours. La préférence entre ordres et l'héritage ne reçoivent ici aucun crédit causal.
- Les deux clauses seules avec le socle de K retrouvent les 340 gestes sur SS10. Elles perdent 4 niveaux sur SS09 et 8 sur SS18 face à la bibliothèque complète. Le maintien des autres savoirs est nécessaire à l'échelle du groupe.
- Sur SS06 deux conflits sont reconnus, gestes 41 et 45, sans changement de commande. Aucun bénéfice de résolution démontré hors source.

## Coût et périmètre

| K sur les 40 départs | Jeux | Niveaux | Gestes |
|---|---:|---:|---:|
| Sans leçons | 15 | 119 | 4 087 |
| Enseignement U917 | 35 | 246 | 6 167 |
| Enseignement U920 | 35 | 248 | 6 296 |
| Nouvelles exécutions sans mémoire | 35 | 248 | 6 296 |
| Observation passive de l'ensemble | 14 | 111 | 3 496 |
| Relations coupées | 14 | 111 | 3 520 |

Les deux derniers contrôles perdent les huit niveaux de SS07 face à l'élève sans enseignement. Ces bras modifient le dispositif complet. Ils n'isolent pas les deux clauses. La perte n'apparaît ni dans l'enseignement précédent ni dans le traitement complet.

Le total des développements passe de 659 700 à 671 026. Les arêtes passent de 21 334 744 à 21 644 428, dont 296 503 de plus sur SS10 et 13 181 de plus sur l'ensemble des autres départs. Le nombre de sondes passe de 575 à 587. Le maximum de branches reste à 32. Le CPU cumulé des processus lecteurs passe de 216,884 s à 225,028 s. Sur un passage le 95e centile cumulé des temps de proposition, d'engagement et de lecture est de 26,72 puis 26,71 ms, avec une pointe de 2,944 s. Ces deux mesures ne donnent pas un verdict de vitesse.

Les [240 épisodes généraux](evidence/U920b-general.json.gz) et [143 ciblés](evidence/U920b-cases.json.gz) comptent 78 471 commandes vérifiées par le rejeu du banc, six annulations et aucun reset. Une fois dédupliqués par jeu et empreinte de parcours, il reste 70 parcours et 7 507 commandes. Les contrôles de la même partie ne sont pas des situations indépendantes.

## Distillation, croissance et analogie inverse

La [table des 270 niveaux](evidence/U920b-levels.json.gz) dénombre 119 crédits conservés face à K vide, 23 premières additions et 106 crédits ultérieurs, cinq essais ouverts et 17 niveaux non atteints. Les 23 premières additions sont relatives à l'ensemble de l'enseignement. U920 en ajoute une face à U917 et rend accessible un niveau de plus. Les résultats combinés proviennent d'un seul parcours par départ.

La [matrice d'enquête](evidence/U920b-growth.json.gz) poursuit L785 à L905, soit 121 comparaisons orientées. Elle conserve les zéros et les pertes, ainsi que les contrastes effectués sur des systèmes affaiblis. Deux clauses supplémentaires, un nouveau module, aucun accroissement du nombre de formes du catalogue. La révision et l'évitement d'un danger sont exécutables. Ni apprentissage durable ni preuve d'un repli anticipé. Le rapprochement avec les réservations de Pico reste une hypothèse de transfert à éprouver sur des ressources intellectuelles.

| Première rupture | Solde de recherches / arêtes | Diagnostic limité au dernier appel |
|---|---:|---|
| DICO L3 | 8 / 238 312 | Aucun projet admissible, enquêtes et sondes épuisées |
| SS06 L2 | 2 / 0 | Capacité en arêtes |
| SS08 L4 | 0 / 110 914 | Capacité en recherches |
| SS09 L6 | 6 / 0 | Capacité en arêtes |
| SS10 L6 | 0 / 70 493 | Enquêtes et recherches épuisées |

Aucun de ces soldes n'explique à lui seul pourquoi le moyen utile n'a pas été trouvé.

## Reproduction

Séries générales au gel `2aecd13b8e0bd915a12d674d25d268f534fd07ee`. Contrastes au correctif `d8888970651298fce78dd5d2293e32c873063d44`, nom externe du bras en minuscules. Le premier lancement des contrastes s'était arrêté avant le premier épisode. Empreintes des modules isolés et leçons du traitement égales dans les deux séries. Les tests ci-dessous recalculent les indicateurs sur archives, sans nouveau départ.

~~~sh
node scripts/unified/transmission/recovery-results.mjs
node --max-old-space-size=5248 scripts/unified/transmission/recovery-growth.mjs
node --test --test-concurrency=1 tests/unified/competing-accounts.test.mjs tests/unified/recovery-growth.test.mjs
node scripts/unified/distillation-register.mjs
~~~
