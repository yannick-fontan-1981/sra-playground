# U874b · Faire répondre plusieurs suites à une même commande

[Protocole](U874-protocole.md) · [Fiche SEQN](distillation/SEQN.md) · [Contrôles](evidence/U874b-cases.json.gz) · [Comparaison appariée](evidence/U874b-general.json.gz) · [270 niveaux](evidence/U874b-levels.json.gz)

**23 jeux sur 40 et 165 niveaux sur 270 pour K instruit.** Face à [U870](U870-resultats.md), la seule trajectoire modifiée est SEQN. Six niveaux et une fin de jeu supplémentaires, aucune perte. Le premier crédit a rendu accessibles les cinq suivants. L’ensemble est un résultat de développement sur les mêmes 40 ouvertures. Aucun résultat supplémentaire sur le jury n’est inféré.

| Lecteur | Jeux terminés | Niveaux | Gestes | Développements | Transitions | Pic de branches |
|---|---:|---:|---:|---:|---:|---:|
| H historique | 40 | 270 | 7 078 | — | — | — |
| K vide | 15 | 119 | 4 087 | 456 684 | 11 220 483 | 31 |
| K passif | 15 | 119 | 4 080 | 458 374 | 11 512 111 | 31 |
| K avec liaison retirée | 15 | 119 | 4 087 | 456 684 | 11 367 686 | 31 |
| K instruit U870 | 22 | 159 | 4 687 | 473 821 | 13 473 060 | 32 |
| K instruit U874 | 23 | 165 | 4 732 | 473 957 | 13 745 687 | 32 |
| Redémarrage | 23 | 165 | 4 732 | 473 957 | 13 745 687 | 32 |

Le cours actif conserve les 119 crédits à froid. Huit premiers gains ont rendu possibles 38 gains en aval. Restent seize tentatives, une observation sans geste et 88 niveaux non atteints. A fournit 4 fins sur 5 et 27/33, B fournit 19 fins sur 35 et 138/237. Le relevé de 48 crédits associés à un enseignement compte les usages, tandis que les 46 crédits supplémentaires reposent sur la comparaison des parcours.

Le lecteur actif consomme 392 recherches, 310 enquêtes, 393 sondes et 114 811 vérifications. En charge simultanée, la consultation a un p95 de 9,87 ms, un maximum de 1 133 ms et un pic de 349 340 Kio. Au second passage, p95 10,04 ms et maximum 1 870 ms. Le témoin vide donne 9,68 ms et 2 067 ms. La consultation passive change le nombre de gestes sur LS20. Elle reste distincte du témoin vide.

## Première contribution et portée

- **G.** Le deuxième geste laisse la progression à un. Le lecteur exclut une possibilité. Il émet la commande 3 au geste suivant, là où le K précédent s’arrêtait. Les gestes des six niveaux sont recomposés à partir des bandes lues et des mesures. L’égalité des 47 actions et de leurs résultats visibles avec le parcours H archivé a été contrôlée après l’essai. La salle K ne reçoit ni ce parcours ni le répertoire des commandes.
- **M.** La consultation relie la liaison d’un signe à une commande, les effets conjoints et les écarts encore présents. Enlever l’une des clauses interdit ce chemin. Cette dépendance est programmée. Les retraits fonctionnels de la révision, de la protection ou de la planification globale sont plus probants. La consultation en une seule passe échoue aussi sur deux anciens acquis, MIND et THER.
- **R.** Sur les 41 réceptions hors crédit, 40 correspondent à la prévision principale et une au rival. Seize font progresser au moins deux lignes. À deux reprises une autre ligne recule simultanément. Les gestes 23 et 31 éliminent la conservation indépendante dans leurs épisodes. Deux lois restent compatibles. Une étiquette de loi unique serait prématurée.
- **E et N3.** Une hypothèse concurrente sert également de producteur de trajet. C’est une relation proposée par le développeur, dont la mobilisation se décide à partir des projections. Elle devient utile en présence d’un a priori trompeur. La découverte autonome de cette relation et son réemploi pour ordonner des calculs restent ouverts.

## Interaction sur SEQN

| Loi considérée d’abord | Seulement son trajet | Éprouver le trajet sous toutes les lois |
|---|---:|---:|
| Interruption | 6 niveaux, 47 gestes, 136 développements | 6, 47, 136 |
| Indépendance | 2 niveaux, 22 gestes, 68 développements | 6, 47, 389 |

Au sixième geste, la priorité donnée à l’indépendance propose la commande 3. Le contrôle par les rivaux change ce choix en 1 avant exécution. Les cinq niveaux après le premier exigent chacun un second trajet sous cet ordre. Au geste 20, une construction de huit commandes laisse une obligation incomplète sous deux simulations. La seconde construction en neuf commandes va jusqu’au bout sous les trois. L’interaction mesurée sur les niveaux vaut 6 − 2 − 6 + 6 = **4**. Il s’agit d’une protection contre une préférence initiale erronée. Le coût des projections face à la préférence favorable est de 7 486 transitions supplémentaires à trajectoire égale.

| Retrait ou modification | Niveaux | Gestes | Première différence de commande ou arrêt |
|---|---:|---:|---:|
| Avant transmission | 0 | 2 | 3 |
| Révision des correspondances figée | 0 | 4 | 2 |
| Progrès indépendants seuls | 1 | 8 | 6 |
| Perte de protection d’une ligne achevée | 1 | 7 | 8 |
| Lignes séparées ou maximum immédiat | 2 | 21 | 6 |
| Recalcul à chaque réception | 3 | 27 | 28 |
| Sans lexique entre niveaux | 6 | 50 | 13 |
| Lexique révisable et simulation | 6 | 47 | — |

La transmission des liaisons réduit les mesures propres au lecteur de 20 à 6. Le retrait de leur révocation garde la même trajectoire. Le danger d’une réutilisation trompeuse est seulement provoqué en laboratoire. Le parcours en sens de classement inverse, le calcul direct équipé des mêmes hypothèses et la consultation à plat retrouvent les 47 gestes. Il n’y a pas d’attribution au volume de l’atlas.

## Contrôles reproductibles

Gel de l’élève `e8f5305d5376cb6c568b66e66da264e02071b617`. Le [contrôleur](../../scripts/unified/transmission/sequence-results.mjs) reconstitue les suites à partir des acceptations et vérifie les prévisions selon une seconde implémentation manipulant des chaînes. La dernière position retenue avant chaque transition reste une prévision marquée comme telle. Le rejeu natif confirme les six crédits. Deux séries de 200 et 88 trajectoires, **25 322 commandes** au total. Les 33 tests du protocole restent distincts. Relecture des archives avec `node --max-old-space-size=6212 scripts/unified/transmission/sequence-results.mjs`. H, U447z, le pilote et les droits sont inchangés.
