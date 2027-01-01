# U860b · Que sait faire K et de quelles preuves dispose-t-on ?

[Mandat](GSA-distillation-apprentissage-autonome.md) · [Annexe historique inchangée](GSA-capital-intellectuel-U858b.md) · [Index](U860-apprentissage.md) · [Données](evidence/U860b-capital.json.gz) · [Vérificateur](../../scripts/unified/transmission/capital-results.mjs)

## Conclusion et portée

K instruit gagne 16 niveaux sur les mêmes départs, conserve les 119 anciens crédits et modifie trois trajectoires. Le retrait de la liaison entre le cours et la décision restitue les 40 trajectoires sans cours. L’effet est causal pour le dispositif de transmission dans ce gel de développement. Les données ne permettent pas de l’attribuer à chacune des quinze déclarations isolément.

Le principal obstacle apparaît dans la structure des preuves. Les 422 consultations abouties suivent 6 graphes. Dans chacun, chaque étape n’a qu’un seul producteur enregistré. Le programme reconstruit la preuve sur des rôles locaux, avec les dépendances fournies. Aucune de ces consultations ne départage deux raccordements concurrents. Il reste possible de choisir entre plusieurs actions physiques. Les deux formes de choix sont comptées séparément.

La prochaine question pour M et l’enrichissement relationnel est de chercher une capacité à partir d’un effet souhaité, puis de déterminer quand ses propriétés permettent une nouvelle composition. Le nombre de consultations passées ne renseigne pas sur cette possibilité pour les formes encore silencieuses.

## Retraits, coûts et transfert

| Gel | Bras | Fins sur 40 | Crédits sur 270 | Gestes | Pertes | Développements | Transitions | Sondes | Vérifications | Branches max | CPU ms |
|---|---|---|---|---|---|---|---|---|---|---|---|
| U858b | active | 18 | 135 | 4453 | 0 | 472656 | 12978217 | 343 | 103082 | 32 | 136104 |
| U858b | empty | 15 | 119 | 4087 | 0 | 456684 | 11220483 | 287 | 92340 | 31 | 135670 |
| U858b | passive | 15 | 117 | 4067 | 2 | 458141 | 11317871 | 271 | 92192 | 31 | 127810 |
| U858b | unlinked | 15 | 119 | 4087 | 0 | 456684 | 11335772 | 287 | 92352 | 31 | 143364 |
| U858b | restart | 18 | 135 | 4453 | 0 | 472656 | 12978217 | 343 | 103082 | 32 | 146326 |
| U859b | active | 18 | 135 | 4453 | 0 | 472660 | 12978239 | 343 | 103077 | 32 | 103853 |
| U859b | empty | 15 | 119 | 4087 | 0 | 456684 | 11220483 | 287 | 92340 | 31 | 103435 |
| U859b | passive | 15 | 119 | 4080 | 0 | 458354 | 11473119 | 283 | 92392 | 31 | 100686 |
| U859b | unlinked | 15 | 119 | 4087 | 0 | 456684 | 11335772 | 287 | 92352 | 31 | 106277 |
| U859b | restart | 18 | 135 | 4453 | 0 | 472660 | 12978239 | 343 | 103077 | 32 | 111089 |

« empty » désigne le même noyau sans cours, « passive » la lecture sans prise de décision par le cours, « unlinked » le retrait du raccordement et « restart » une nouvelle exécution à cours chargé. La répétition vérifie les 40 empreintes de gestes et les 40 journaux de décision dans chaque gel. Elle ne forme pas un nouvel échantillon, ni une preuve de rétention après apprentissage.

Les 5 jeux officiels exposés passent de 3 fins et 21 crédits à 4 fins et 27 crédits sur 33. Les 35 créations passent de 12 et 98 à 14 et 108 sur 237. Ces sous-ensembles sont tous deux de développement. Aucune mesure sur le jury.

Coût sur les 144 couples départ–niveau atteints des deux côtés, depuis l’ouverture du niveau jusqu’à sa fin ou son premier blocage. La durée et les choix peuvent différer au sein de chaque couple. Il ne s’agit donc pas de préfixes imposés. Les CPU des tableaux complets proviennent des sessions historiques, sans attribution de vitesse entre deux passages.

| Gel | Bras | Branches cumulées | Recherches | Développements | Transitions | Enquêtes | Sondes | Vérifications |
|---|---|---|---|---|---|---|---|---|
| U858b | reference | 17549 | 289 | 456684 | 11220483 | 208 | 287 | 92340 |
| U858b | taught | 17535 | 289 | 457153 | 11334699 | 204 | 279 | 92330 |
| U859b | reference | 17549 | 289 | 456684 | 11220483 | 208 | 287 | 92340 |
| U859b | taught | 17530 | 290 | 457157 | 11334721 | 204 | 279 | 92325 |

Entre U858b et U859b le cours est identique. Les 37 parcours déjà identiques à K vide restent inchangés et les trois parcours améliorés aussi. Seule une trajectoire passive change entre les deux gels (LOGI). La réserve de réception rétablit deux crédits. Le passif de U859b termine encore LS20 en sept gestes de moins que son K vide. Voir le [contrôle croisé](U859-resultats.md).

## Ce que le changement de décision démontre

| Jeu | Premier geste différent | Sans cours | Avec cours | Crédits avant | Après | Écart gestes |
|---|---|---|---|---|---|---|
| CATR | 1 | clic (26, 17) | clic (31, 47) | 0 | 6 | 31 |
| LOGI | 2 | clic (3, 50) | clic (49, 50) | 2 | 6 | 11 |
| LS20 | 42 | 1 | 4 | 1 | 7 | 324 |

- [CATR](U853-resultats.md) associe des contributions à des commandes et confronte deux formes d’agrégation fournies. Le réglage local et le choix entre conventions ne démontrent pas l’invention de leur langage.

- [LS20](U857-resultats.md) révise une règle de déplacement quand une longueur de cinq échoue à expliquer une longueur de huit. La généralisation à la place libre fait partie du langage fourni. La mesure, la restriction et le réemploi sont locaux.

- [LOGI](distillation/LOGI.md) révise les connexions et peut apprendre en observant un autre projet. L’équivalence par décompte est fournie. Les quatre conditions de [U858](U858-resultats.md) donnent 3, 5, 3, 6 crédits, soit une interaction de +1. Le gain face au contemporain est de quatre crédits. L’oubli inter-niveau fait tomber le résultat de 6 à 4. Un transfert hors lignée demeure à éprouver.

Le dispositif explicite atteint V1 sur les emplois vérifiés. Les trois jeux ont été étudiés pendant la conception. La mémoire native peut durer une partie. Les descendants V2 après redémarrage, le transfert V3 et la rétention V4 restent hors preuve pour ces trois gains. Les expériences [U845](U845-resultats.md) et [U847](U847-resultats.md) restent des lignées C séparées.

## Patrimoine explicite et rattachements

Les cinq éditions contiennent 58 occurrences pour 15 définitions distinctes, 13 besoins et 13 libellés de parents. Le parent est une relation déclarée. Son nom n’atteste ni la lecture d’un parent exécutable distinct ni un transfert. Les variantes de changement d’attribut et d’agrégation coexistent. Leur fusion reste injustifiée.

| Édition | Taille | Ajouts | Retraits |
|---|---|---|---|
| initial | 8 | 8 | 0 |
| properties | 10 | 2 | 0 |
| timing | 12 | 2 | 0 |
| visibility | 13 | 1 | 0 |
| relays | 15 | 2 | 0 |

| Famille requise | Propositions actives | Besoin | Parent | Preuves liées | Projets retenus | Niveaux distincts |
|---|---|---|---|---|---|---|
| action | symmetry, replacement | infer-change-of-attribute | causation | 363 | 320 | 6 |
| aggregation | direction, sum | combine-shared-causes | composition | 33 | 33 | 6 |
| collection | separate | account-for-open-conditions | completeness | 101 | 93 | 1 |
| continuation | free-space | explain-extra-displacement | conditional-effect | 0 | 0 | 0 |
| correspondence | same-endpoints | identify-related-occurrences | relational-analogy | 33 | 33 | 6 |
| coupling | realign | find-remote-influence | functional-composition | 26 | 20 | 6 |
| dependence | exchangeable | revise-contribution | controlled-comparison | 26 | 20 | 6 |
| encounter | project | arrange-coincidence | synchronization | 147 | 118 | 2 |
| equivalence | quotient | identify-target-discrepancy | structural-analogy | 363 | 320 | 6 |
| expression | relative-axis | bind-relative-effect | change-of-frame | 33 | 33 | 6 |
| intervention | reverse | find-editable-relation | reversibility | 59 | 53 | 12 |
| recurrence | reenter | reopen-unsatisfied-requirement | repeatability | 363 | 320 | 6 |
| visibility | accumulate | recover-under-missing-evidence | conditional-permanence | 76 | 76 | 1 |

Une liaison est une feuille de la preuve sélectionnée avant décision. Un projet retenu inclut la requête de cette preuve dans sa portée et émet une commande. Plusieurs relations participent à la même décision. Les colonnes ne s’additionnent pas. Le champ eligible fournit les familles chargées, pas leur applicabilité. Certaines opérations interviennent plus tard. Par exemple continuation ne figure dans aucune feuille de cette recherche mais predictSite peut consulter la proposition free-space lors de la projection. Les journaux historiques ne mesurent pas séparément tous ces appels.

| Feuilles du cours | Étapes | Consultations | Projets retenus | Ouvertures | Un seul raccord par étape |
|---|---|---|---|---|---|
| aggregation · correspondence · expression · intervention | 5 | 33 | 33 | CATR | oui |
| coupling · dependence · intervention | 3 | 26 | 20 | LOGI | oui |
| action · encounter · equivalence · recurrence | 4 | 46 | 25 | LS19, LS20 | oui |
| action · equivalence · recurrence | 4 | 140 | 126 | LS20 | oui |
| action · collection · encounter · equivalence · recurrence | 4 | 101 | 93 | LS20 | oui |
| action · equivalence · recurrence · visibility | 4 | 76 | 76 | LS20 | oui |

## Occasions, révisions et atlas

| Départ | Demandes locales | Consultations | Liaisons | Projets retenus | Concordances | Démentis | Sans mesure | Sans retour |
|---|---|---|---|---|---|---|---|---|
| CATR | 33 | 33 | 33 | 33 | 27 | 0 | 6 | 0 |
| LOGI | 26 | 26 | 26 | 20 | 17 | 3 | 6 | 0 |
| LS19 | 33 | 18 | 18 | 0 | 25 | 7 | 0 | 1 |
| LS20 | 370 | 345 | 345 | 320 | 345 | 19 | 6 | 0 |
| Ensemble | 462 | 422 | 422 | 373 | 414 | 29 | 18 | 1 |

L’unité est un tour portant un besoin local de changement, en incluant les décisions d’abstention. Une même condition peut persister. Un retour peut porter sur le geste d’autrui. Les réponses terminales sans image restent sans mesure. Une concordance vérifie une prévision locale et ne compte pas comme une règle acquise. Sur LS19, 15 tours manquent d’influence observée et les 18 autres ne trouvent aucune transformation compatible.

L’atlas est relié au [catalogue vérifié U836b](U836-carte.md). La reprise du dernier relevé de chaque tour évite de compter plusieurs fois les mêmes consultations au choix, à l’engagement et au retour. 5908 consultations donnent 5931 mentions de formes dans une réponse. Une réponse peut mobiliser plusieurs formes. Les 18 identités sont celles déjà observées lors de la campagne historique. L’applicabilité des autres formes, l’influence propre sur le choix et la nécessité de chaque calcul sont inconnues.

| Famille | Catalogue | U835 | U858b | Mentions |
|---|---|---|---|---|
| world | 400 | 5 | 5 | 544 |
| reasoning | 300 | 12 | 12 | 5380 |
| mobilization | 200 | 1 | 1 | 7 |

| Forme | Réponses | Tours distincts | Départs | Avant choix | Engagement | Réception |
|---|---|---|---|---|---|---|
| reasoning.optimize.lex | 4457 | 4453 | 40 | 4457 | 0 | 0 |
| reasoning.revision.disprove | 411 | 392 | 10 | 0 | 0 | 411 |
| world.motion.drift | 300 | 221 | 4 | 300 | 0 | 0 |
| reasoning.abduction.difference | 197 | 197 | 3 | 0 | 0 | 197 |
| world.shapes.hollow | 176 | 107 | 17 | 118 | 0 | 58 |
| reasoning.induction.mode | 158 | 46 | 8 | 158 | 0 | 0 |
| world.symmetry.colorRenaming | 44 | 12 | 3 | 44 | 0 | 0 |
| reasoning.abduction.joint | 38 | 28 | 4 | 38 | 0 | 0 |
| reasoning.factor.join | 32 | 28 | 8 | 32 | 0 | 0 |
| reasoning.constraints.inject | 31 | 28 | 8 | 31 | 0 | 0 |
| reasoning.constraints.hitting | 24 | 21 | 8 | 24 | 0 | 0 |
| world.geometry.ray | 23 | 8 | 1 | 23 | 0 | 0 |
| reasoning.induction.threshold | 23 | 23 | 1 | 0 | 0 | 23 |
| reasoning.analogy.agreement | 7 | 7 | 4 | 7 | 0 | 0 |
| mobilization.inquiry.worst | 7 | 7 | 3 | 7 | 0 | 0 |
| world.symmetry.radial | 1 | 1 | 1 | 1 | 0 | 0 |
| reasoning.abduction.occluded | 1 | 1 | 1 | 1 | 0 | 0 |
| reasoning.deduction.contrapose | 1 | 1 | 1 | 1 | 0 | 0 |

## Premier blocage des 40 parties

Les 3 premiers blocages levés donnent accès à 13 crédits ultérieurs. Il reste 22 premiers niveaux ouverts et 113 niveaux non atteints. Le motif décrit le dernier arrêt constaté et peut être en aval de la cause. La colonne H reprend le professeur isolé de U850. Le nombre de gestes retenus décrit le projet issu de la demande enseignée.

| Départ | Lot | H | K vide | K instruit | Arrêt initial | Arrêt actuel | Suite gagnée | Gestes retenus |
|---|---|---|---|---|---|---|---|---|
| AMZE | B | 6 | 6 | 6 | terminé | terminé | — | 0 |
| AS66 | B | 9 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| CATL | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| CATR | B | 6 | 0 | 6 | L1 · no-anchored-operator | terminé | 2, 3, 4, 5, 6 | 33 |
| CAVA | B | 6 | 6 | 6 | terminé | terminé | — | 0 |
| CONN | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| DAME | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| DICO | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| DIM6 | A | 8 | 8 | 8 | terminé | terminé | — | 0 |
| DNOI | B | 6 | 6 | 6 | terminé | terminé | — | 0 |
| FITE | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| FT09 * | B | 6 | 6 | 6 | terminé | terminé | — | 0 |
| HOLE | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| LOGI | B | 6 | 2 | 6 | L3 · measurement-limit | terminé | 4, 5, 6 | 20 |
| LS19 | B | 8 | 1 | 1 | L2 · no-reachable-difference | L2 · no-reachable-difference | — | 0 |
| LS20 * | B | 7 | 1 | 7 | L2 · no-reachable-difference | terminé | 3, 4, 5, 6, 7 | 320 |
| MEMO | B | 6 | 2 | 2 | L3 · no-anchored-operator | L3 · no-anchored-operator | — | 0 |
| MIND | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| REWI | B | 6 | 0 | 0 | L1 · no-reachable-difference | L1 · no-reachable-difference | — | 0 |
| RLAI | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| SB26 * | B | 8 | 8 | 8 | terminé | terminé | — | 0 |
| SC25 * | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| SEQN | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| SERI | B | 6 | 6 | 6 | terminé | terminé | — | 0 |
| SKBN | B | 6 | 1 | 1 | L2 · no-reachable-difference | L2 · no-reachable-difference | — | 0 |
| SS02 | B | 8 | 8 | 8 | terminé | terminé | — | 0 |
| SS03 | A | 8 | 8 | 8 | terminé | terminé | — | 0 |
| SS04 | A | 8 | 8 | 8 | terminé | terminé | — | 0 |
| SS05 | A | 8 | 8 | 8 | terminé | terminé | — | 0 |
| SS06 | A | 8 | 1 | 1 | L2 · capacity | L2 · capacity | — | 0 |
| SS07 | A | 8 | 8 | 8 | terminé | terminé | — | 0 |
| SS08 | A | 8 | 3 | 3 | L4 · capacity | L4 · capacity | — | 0 |
| SS09 | A | 8 | 1 | 1 | L2 · capacity | L2 · capacity | — | 0 |
| SS10 | A | 8 | 3 | 3 | L4 · capacity | L4 · capacity | — | 0 |
| SS18 | A | 8 | 0 | 0 | L1 · capacity | L1 · capacity | — | 0 |
| STCK | B | 6 | 0 | 0 | L1 · no-anchored-operator | L1 · no-anchored-operator | — | 0 |
| SYME | B | 6 | 6 | 6 | terminé | terminé | — | 0 |
| THER | B | 6 | 0 | 0 | L1 · no-reachable-difference | L1 · no-reachable-difference | — | 0 |
| TR87 * | B | 6 | 6 | 6 | terminé | terminé | — | 0 |
| ZIPP | B | 6 | 6 | 6 | terminé | terminé | — | 0 |

L’astérisque distingue les cinq jeux officiels locaux. Les données par niveau sont celles de [U858b](evidence/U858b-levels.json.gz) et [U859b](evidence/U859b-levels.json.gz).

## Coûts d’ingénierie et méthode de reproduction

| Intervalle | Poste | Fichiers | Ajouts | Retraits | Binaires |
|---|---|---|---|---|---|
| 602163021 → 0c5585586 | docs | 27 | 1670 | 1 | 0 |
| 602163021 → 0c5585586 | archives | 32 | 0 | 0 | 32 |
| 602163021 → 0c5585586 | courses | 5 | 5 | 0 | 0 |
| 602163021 → 0c5585586 | instrumentation | 30 | 2421 | 1 | 0 |
| 602163021 → 0c5585586 | mechanisms | 30 | 3226 | 13 | 0 |
| 602163021 → 0c5585586 | contracts | 2 | 159 | 0 | 0 |
| 602163021 → 0c5585586 | tests | 8 | 682 | 0 | 0 |
| 0c5585586 → 1b2f6d26d | docs | 4 | 94 | 0 | 0 |
| 0c5585586 → 1b2f6d26d | archives | 3 | 0 | 0 | 3 |
| 0c5585586 → 1b2f6d26d | instrumentation | 3 | 175 | 1 | 0 |
| 0c5585586 → 1b2f6d26d | mechanisms | 7 | 128 | 21 | 0 |
| 0c5585586 → 1b2f6d26d | tests | 1 | 72 | 0 | 0 |

Le premier intervalle de 9231 secondes entre commits confirme les 32 fichiers de src/gsa, +3 385 et −13 lignes. Le classement par chemin distingue contrats des cours, mécanismes du lecteur, fichiers de déclarations, instrumentation hors décision, tests, archives et documents. Les réglages et adaptateurs mêlés aux mécanismes ne sont pas isolés. La durée de travail humain et son attribution à une règle sont inconnues.

Depuis la racine, sous Node 24 avec les révisions Git indiquées, exécuter `node --max-old-space-size=6212 scripts/unified/transmission/capital-results.mjs`. L’option `--write` régénère les deux fichiers. La vérification contrôle les objets Git des sources, les sous-ensembles de développement, les signatures de résultats, les limites et suites de coûts, l’ordre des preuves et le rendu. Aucun simulateur de jeu ne démarre.

Schéma v1 du [relevé](evidence/U860b-capital.json.gz) · register contient l’identité sémantique de chaque déclaration close, sa version, ses éditions et ses occurrences. pictures conserve par gel les références Git, le graphe, les bras, les coûts, les parcours et les preuves. Dans summary, usage.occasions renvoie au départ et au tour numéroté depuis un de l’archive, usage.compositions sépare les graphes et leurs emplois, atlas.rows conserve les 900 lignes. games.paths relie l’empreinte de chaque exécution à la preuve. Les valeurs nulles d’influence ou de rétention signifient non mesuré. delta compare les parcours et la seule évolution du cours. engineering donne les fichiers et la méthode de ventilation.

Les clés des objets sont triées. Les déclarations sans variables conservent l’ordre des rôles, exceptions et portées. Les références locales de sujet sont unifiées après vérification. Seules les conjonctions de prémisses sont triées, l’ordre causal des étapes est conservé. Une définition modifiée sous un même libellé demande examen avant fusion. Les empreintes techniques ne constituent pas un décompte de concepts indépendants.
