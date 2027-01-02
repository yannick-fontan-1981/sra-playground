# U926c · Le coût d’une cession en cours de partie

**Repère U680y/z — 455/931 niveaux et 62/138 jeux en 16 410 commandes. Nouveau moteur sur le même panel — niveaux et jeux non mesurés.**

[Dossier daté](U926-R138-2027-01-02.md) · [Gel U926b](https://github.com/yannick-fontan-1981/sra-playground/commit/2dc43929d5a3b03454550b34d7384e595d115a42) · [Règles](U926-protocole.md) · [Reçus complets](evidence/U926c-comparison.json.gz) · [Contrôle](../../scripts/unified/readiness/coverage.mjs) · [HK](U850-distillation.md) · [S7](U915-circonstances.md)

**Sur A+B, H termine 270 niveaux et 40 jeux, K+ seul 249 et 35. Aucun des trois relais expérimentaux ne conserve les deux acquis de H.** Il serait trompeur de choisir le meilleur résultat par jeu. Il faut tester une politique unique qui décide assez tôt si elle peut prendre la responsabilité de toute la suite. La série est intégralement exposée. Elle ne mesure aucun transfert indépendant.

## Comparaison à droits constants

320 départs, 401 sessions de lecteurs et 49 104 commandes avec rejeu depuis l’ouverture. La partie, les soldes et les retours sont conservés à la cession. Le contrôle apparie toutes les ouvertures et factures, vérifie chaque débit, chaque crédit, la première décision du repreneur et les signatures des parcours. Les deux H reproduisent les 40 trajectoires, les crédits et les compteurs de [U722b](evidence/U722b-intact.json.gz). Les deux K reproduisent les 80 suites et tous les événements des mêmes bras de [U924b](evidence/U924b-general.json.gz). Une troisième instance K+ à froid retrouve les 40 suites de K+ et le même travail de recherche. Les différences de coût CPU persistent.

| Politique | Niveaux /270 | Jeux /40 | Commandes | Zéro / partiels / finis | Crédits partiels + finis | Pertes face à H, premières + aval | Undo / reset hôte |
|---|---:|---:|---:|---|---|---|---|
| H historique | 270 | 40 | 7078 | 0 / 0 / 40 | 0 + 270 | 0 + 0 | 3 / 0 |
| H instrumenté | 270 | 40 | 7078 | 0 / 0 / 40 | 0 + 270 | 0 + 0 | 3 / 0 |
| K0 | 119 | 15 | 4087 | 16 / 9 / 15 | 15 + 104 | 25 + 126 | 0 / 0 |
| K+ | 249 | 35 | 6319 | 0 / 5 / 35 | 17 + 232 | 5 + 16 | 0 / 0 |
| F à abstention | 249 | 35 | 6735 | 0 / 5 / 35 | 17 + 232 | 5 + 16 | 3 / 0 |
| F au crédit | 199 | 28 | 5311 | 0 / 12 / 28 | 14 + 185 | 12 + 59 | 9 / 4 |
| F à moitié | 211 | 28 | 6177 | 5 / 7 / 28 | 27 + 184 | 12 + 47 | 6 / 2 |
| K+ relancé | 249 | 35 | 6319 | 0 / 5 / 35 | 17 + 232 | 5 + 16 | 0 / 0 |

H donne la borne haute sur cet ensemble. Aucune ligne ne gagne de niveau ou de jeu face à ce témoin. Les trois relais perdent respectivement 5, 12 et 12 jeux face à H. L’action 7 du menu apparaît une fois dans chaque bras avec K et reste distincte d'une annulation hôte. Les échecs de K seul sont des abstentions, ceux des trois relais correspondent à l’épuisement des gestes du niveau en cours.

| Politique | A /80 | A /10 | B /190 | B /30 | Crédits K | Crédits H | Gestes K | Gestes H |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| H historique | 80 | 10 | 190 | 30 | 0 | 270 | 0 | 7078 |
| H instrumenté | 80 | 10 | 190 | 30 | 0 | 270 | 0 | 7078 |
| K0 | 48 | 5 | 71 | 10 | 119 | 0 | 4087 | 0 |
| K+ | 63 | 6 | 186 | 29 | 249 | 0 | 6319 | 0 |
| F à abstention | 63 | 6 | 186 | 29 | 249 | 0 | 6319 | 416 |
| F au crédit | 59 | 7 | 140 | 21 | 40 | 159 | 664 | 4647 |
| F à moitié | 52 | 4 | 159 | 24 | 61 | 150 | 1896 | 4281 |
| K+ relancé | 63 | 6 | 186 | 29 | 249 | 0 | 6319 | 0 |

Un crédit désigne ici le lecteur qui a émis la dernière commande. Il peut reprendre une situation préparée par l’autre. L’ancienne association F12 avec K10 donnait 270 et 40 en 7 190 gestes sur ce terrain. La formation et le moteur de décision ont changé depuis [U815](U815-resultats.md).

## Ce qui change réellement

| Comparaison sur les mêmes départs | Niveaux gagnés, première différence + aval | Niveaux perdus, première différence + aval | Jeux gagnés / perdus | Trajectoires égales | Commandes communes avant divergence |
|---|---:|---:|---:|---:|---:|
| K+ face à K0 | 23 + 107 | 0 | 20 / 0 | 17 | 3 941 |
| K+ face à H | 0 | 5 + 16 | 0 / 5 | 6 | 519 |
| Céder à l’abstention face à K+ | 0 | 0 | 0 / 0 | 35 | 6 319 |
| Céder au premier crédit face à K+ | 3 + 6 | 11 + 48 | 3 / 10 | 4 | 1 069 |
| Céder à moitié face à K+ | 3 + 6 | 12 + 35 | 3 / 10 | 6 | 2 042 |

Les 71 clauses enseignées ajoutent 130 niveaux et 20 fins face à l'absence de cours. Le constat sur leurs coûts reste celui des [retraits U924](U924-resultats.md). Calculer sans autoriser l’effet et couper les liaisons donne 111 et 14, contre 119 et 15 sans enseignement. Le coût du travail préparatoire peut donc modifier le comportement.

Le relais au crédit intervient 40 fois. Les 28 jeux terminés utilisent les deux lecteurs. Les gains face à K+ sont DICO, SS09 et SS10. Dix autres jeux terminés par K+ ne le sont plus. SS08 perd également deux niveaux sans changer son statut partiel. Les cinq premières pertes ont motivé [l’interruption de H par lui-même](U928-protocole.md).

Le seuil de moitié est atteint dans 36 parties, 12 fois après au moins un crédit, 24 avant. Quatre succès restent entièrement à K, 24 sont mixtes. Les trois mêmes jeux sont récupérés, avec dix autres fins sacrifiées. Le seuil ne préserve ni l’information déjà acquise ni une réserve adaptée à la suite. Une cession au bon moment pour un cas peut ruiner l’autre.

### Reprise tardive

Après l’abstention, H consomme **416 gestes et ne gagne aucun crédit**. Les cinq numéros ci-dessous sont des positions dans le parcours complet. Le solde de gestes concerne le niveau courant. Le premier geste est effectivement exécuté puis contrôlé. Les suites physiques précédentes et leur prix concordent exactement avec K+ isolé.

| Cas | Reprise au geste | Crédits antérieurs | Gestes disponibles | Branches K déjà utilisées | Première action H | État communiqué |
|---|---:|---:|---:|---:|---|---|
| DICO | 22 | 2 | 68 | 3 | clic (14,36) | Plus d’enquête ni de sonde |
| SS06 | 45 | 1 | 31 | 8 | 4 | Plus de transition |
| SS08 | 174 | 3 | 21 | 0 | clic (54,42) | Plus de recherche d’itinéraire |
| SS09 | 230 | 5 | 138 | 1 | clic (21,36) | Plus de transition |
| SS10 | 364 | 6 | 158 | 0 | clic (18,35) | Toutes les dimensions positives, aucun opérateur ancré pour K |

Quatre soldes épuisent au moins une ressource. Sur SS10, 248 805 transitions, huit recherches, une enquête et dix sondes sont pourtant encore disponibles. L’épuisement ne suffit donc pas à rendre compte de toutes les cessions tardives. Aucun budget n’est reconstitué. La limite de branches du lecteur de H reste conservatrice après une abstention coûteuse.

**Retours observables.** Dans les événements de K+, 210 changements de participant observés après sélection, dont DIM6 au geste 11. 109 lectures non mesurables sur 106 gestes et 111 démentis sur 105 gestes, dont AS66 aux gestes 2 et 4. 897 mentions de révision sur 867 gestes. L'absence de mesure ne compte pas comme démenti. Ces événements ne démontrent pas chacun un gain. Il n’y a aucune abstention initiale dans K0 ou K+. Il reste à éprouver le refus initial explicite, avant émission de commande, et son coût. Un refus par politique de relais doit être distingué du silence spontané de K.

## Coûts et limites

Les paires de nombres sont données dans l’ordre des deux versions. Un niveau non atteint garde son statut de non-tentative dans le calcul des coûts. Le compteur des tentatives porte sur les niveaux atteints même si aucun geste n’est ensuite possible.

| Départ puis variante | Réussis par les deux | Réussis seulement par la variante | Réussis seulement au départ | Ni l’un ni l’autre |
|---|---|---|---|---|
| K0 puis K+ | 119 niveaux, 3 869 / 3 865 gestes | 130, 148 / 2 364 | Aucun | 21, 70 / 90 |
| H puis K+ | 249, 6 087 / 6 229 | Aucun | 21, 991 / 90 | Aucun |
| K+ puis abstention | 249, 6 229 / 6 229 | Aucun | Aucun | 21, 90 / 506 |
| K+ puis crédit | 190, 4 150 / 4 292 | 9, 20 / 481 | 59, 2 079 / 496 | 12, 70 / 42 |
| K+ puis moitié | 202, 4 707 / 4 733 | 9, 20 / 481 | 47, 1 522 / 963 | 12, 70 / 0 |

Sur les niveaux que les deux terminent, K+ utilise 142 commandes de plus que H. Sa dépense totale de gestes inférieure s’explique en partie par les interruptions. Son coût de calcul mesuré reste moindre.

| Version | CPU K s | CPU H s | CPU hôte s | CPU comptée s | Pic lecteur Kio | Somme démarrages s | Somme durées s | Plus long s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| H historique | 0,00 | 1173,04 | 129,72 | 1302,76 | 1547980 | 72,84 | 1009,65 | 89,45 |
| H instrumenté | 0,00 | 1145,73 | 128,46 | 1274,19 | 1614560 | 64,06 | 979,94 | 92,12 |
| K0 | 122,72 | 0,00 | 57,90 | 180,62 | 341700 | 20,43 | 140,84 | 16,37 |
| K+ | 163,06 | 0,00 | 124,17 | 287,23 | 345300 | 20,93 | 234,28 | 18,04 |
| F à abstention | 163,86 | 62,32 | 119,42 | 345,60 | 739012 | 29,20 | 275,28 | 33,89 |
| F au crédit | 51,34 | 737,29 | 98,75 | 887,39 | 1403828 | 80,86 | 664,32 | 66,05 |
| F à moitié | 74,95 | 707,31 | 122,67 | 904,93 | 807472 | 80,49 | 697,49 | 84,05 |
| K+ relancé | 163,23 | 0,00 | 118,57 | 281,79 | 344184 | 21,36 | 229,07 | 18,43 |

Windows x64, Node 24.22.1, quatre travailleurs en ordre tournant. Durée de série 1 170,22 s. Les sommes de durées incluent les démarrages et les attentes simultanées. Les démarrages n’incluent pas la préparation du paquet de H. Pic hôte 523 076 Kio commun aux mesures d’un processus réutilisé. Le pic du lecteur est le maximum d’un seul lecteur. La CPU comptée comprend les lecteurs et le travailleur de développement. Elle ne couvre pas la CPU des sous-processus de rendu, Git et rejeu. Aucune conclusion de vitesse universelle. **Coût non accepté** à cette étape.

| Version | Maximum de branches | Recherches | Développements | Transitions | Contrôles | Enquêtes | Sondes |
|---|---:|---:|---:|---:|---:|---:|---:|
| H historique | 30 | 505 | 1981807 | 12696194 | 759301 | 111 | 87 |
| H instrumenté | 30 | 505 | 1981807 | 12696194 | 759301 | 111 | 87 |
| K0 | 31 | 289 | 456684 | 11220489 | 92340 | 208 | 287 |
| K+ | 32 | 579 | 667175 | 21758571 | 129781 | 427 | 589 |
| F à abstention | 32 | 586 | 702717 | 22007373 | 153207 | 429 | 591 |
| F au crédit | 32 | 370 | 1166931 | 9495954 | 424923 | 140 | 139 |
| F à moitié | 32 | 338 | 976478 | 10996240 | 569121 | 154 | 151 |
| K+ relancé | 32 | 579 | 667175 | 21758571 | 129781 | 427 | 589 |

Ces sommes concernent les ressources intellectuelles partagées et les offres non suivies de geste. Les autres organes de H conservent leurs plafonds propres. Les compteurs ne décrivent pas tout le coût machine.

## Vérifier sans nouvelle partie

Le vérificateur ouvre exclusivement les archives de développement indiquées. Le paramètre de création est réservé à la copie de travail contenant les reçus produits sous le gel. L’écriture refuse de remplacer une archive.

~~~sh
node scripts/unified/readiness/coverage.mjs
node --test --test-concurrency=1 tests/unified/readiness-coverage.test.mjs tests/unified/readiness-relay.test.mjs tests/unified/readiness-development.test.mjs
~~~

13 tests réussis. Le programme teste aussi la permutation des reçus, la suppression d’un bras, la manipulation d’une charge et l’altération du geste et de l’état de reprise. La suite exige un relais qui évite à la fois les recherches payées en double et une interruption tardive de la mémoire. Le pilote d’usage demeure inchangé.
