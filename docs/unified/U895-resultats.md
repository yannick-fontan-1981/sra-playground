# U895b · Retrouver un exemple sans recevoir le défilement

[Gel](U895-protocole.md) · [Dossier REWI](distillation/REWI.md) · [40 départs](evidence/U895b-general.json.gz) · [21 conditions](evidence/U895b-cases.json.gz) · [270 niveaux](evidence/U895b-levels.json.gz) · [Rejeux](evidence/U895b-observations.json.gz) · [Croissance et audit inverse](evidence/U895b-growth.json.gz)

K instruit termine REWI en 29 commandes publiques. H utilisait une suite d’images intermédiaires, indisponible à K. Le développeur a traduit l’idée de chercher la même conjonction de marques dans plusieurs contextes. K se construit un autre parcours. Il identifie les adresses, conserve les réponses déjà obtenues et désigne une occurrence. Ce gain est attribuable à l’enseignement et aux calculs fournis sur une admission de développement. Aucun nouveau gain à l’aveugle.

## Comparaison native

| Condition | Jeux sur 40 | Niveaux sur 270 | Gestes | Transitions débitées |
|---|---:|---:|---:|---:|
| K contemporain à vide | 15 | 119 | 4 087 | 11 220 483 |
| K observateur | 15 | 119 | 4 080 | 11 715 042 |
| K sans liaison | 15 | 119 | 4 087 | 11 556 861 |
| [K instruit U893b](U893-resultats.md) | 30 | 212 | 5 128 | 17 349 922 |
| K instruit U895b | 31 | 218 | 5 154 | 17 717 874 |
| Redémarrage à froid | 31 | 218 | 5 154 | 17 717 874 |

Sur les cinq départs officiels, 5/5, 33/33, 864 gestes. Sur les 35 autres, 26/35, 185/237, 4 290 gestes. Les 40 empreintes de commandes sont reproduites à froid. Les 39 parcours sans changement face au cours précédent ont été comparés geste par geste. Aucun crédit ou jeu perdu. Les 99 crédits de plus qu’à vide comprennent 17 premiers déblocages et 82 niveaux ultérieurs rendus accessibles. 43 niveaux demeurent inobservés en aval de neuf premiers arrêts.

## Ce que les essais isolent

Les cinq conditions sur 40 départs et les 21 conditions sur quatre départs totalisent 284 parcours avec contrôles et répétitions. À l’ouverture de REWI, l’ancien choix était la commande 3. La demande de différenciation conduit au clic (27, 48) puis (31, 48) puis à la validation (32, 23). Les deux premiers retours publics ont modifié la position sélectionnée sans altérer l’exemple. Au troisième geste, la seule marque la plus discriminante laisse deux candidats, aucun au centre recherché. K doit vérifier leur voisinage et les autres occurrences candidates. Ce retrait fait abandonner la vue gagnante.

| Sur REWI | Niveaux | Gestes | Premier changement | Sondes | Transitions |
|---|---:|---:|---:|---:|---:|
| Cours précédent | 0 | 3 | 1 | 3 | 55 807 |
| Référence | 6 | 29 | — | 23 | 403 538 |
| Oubli des vues | 0 | 12 | 2 | 12 | 86 964 |
| Une seule marque | 0 | 4 | 3 | 4 | 58 942 |
| Oubli et marque unique | 0 | 12 | 2 | 12 | 86 673 |
| Désignation relative uniquement | 6 | 31 | 1 | 25 | 466 104 |
| Sans lecture de sélection | 6 | 30 | 1 | 24 | 408 155 |
| Relatif sans position de départ connue | 0 | 3 | 1 | 3 | 66 722 |
| Parcours croissant | 6 | 41 | 1 | 35 | 446 893 |
| Parcours décroissant | 6 | 31 | 1 | 25 | 410 610 |
| Profils hérités seuls | 0 | 3 | 1 | 3 | 66 683 |
| Liaison retirée après recherche | 0 | 3 | 1 | 3 | 66 730 |
| Sans valeur d’information | 0 | 3 | 1 | 3 | 66 861 |
| Calcul direct équipé | 6 | 29 | — | 23 | 397 670 |

La mémoire des consultations et la conjonction ont une interaction de +6 niveaux sur cette suite cumulative. Les deux accès, absolu ou relatif avec repère, peuvent se remplacer. Leur interaction de −6 indique une redondance au plafond. Le cas sans repère suppose la bonne exécution de 24 demandes de vue. Aucune n’est comptée comme mesure de réception. Le retrait de la clause de lecture issue de DICO empêche de former une consultation ici et retire aussi deux niveaux à DICO. L’interaction +6 de cette clause avec la comparaison de vues mesure une dépendance du programme fourni. Il n’y a pas de découverte autonome de ce lien.

## Vérifications et coûts

Pour vérifier les 29 comparaisons indépendamment de la méthode de recherche, l’examinateur reprend les cadres perçus à l’ouverture, puis effectue toutes les comparaisons, y compris celles qu’un index inverse éviterait. Les 50 721 emplacements des vues consultées donnent les mêmes occurrences au terme de 3 246 144 comparaisons de pixels. K n’a effectué que 1 504 comparaisons dans sa vérification locale après indexation. Ces deux comptes ne couvrent ni la perception ni la construction de l’index. Aux gestes 27 et 29 il existe un autre emplacement à une marque d’écart. Les six points validés coïncident avec ceux de H. L’identité de la vue initiale après le défilement de H est également vérifiée six fois.

K débite 573 tests et culmine à 30 branches sur REWI. Le calcul direct avec les mêmes moyens reçoit les connexions, débite 231 tests et culmine à 18. L’index rend la substitution et le refus interrogeables, avec 5 868 transitions de plus. Sur A+B, 5 163 consultations pour K instruit. Médiane 3,48 ms, p95 9,61 ms, maximum 1 248,35 ms, pic 32 branches. Les calculs ont été menés en parallèle, sans conclusion générale de vitesse.

## Cinq directions et limites

- **Ascendante.** L’identité recherchée dépend du contenu et la portée d’une réfutation dépend de la vue effectivement observée.
- **Descendante.** Trois nouveaux profils décrivent la consultation, l’adresse adjacente et la correspondance exacte. L’index relie une demande à un ou plusieurs producteurs, dans les deux sens. Le changement de fournisseur et l’abstention ont aussi été vérifiés avec une source ajoutée en situation construite. Une hypothèse non établie ne suffit pas.
- **Horizontale.** Le réemploi de la lecture persistante vient de DICO. Le nouveau moyen n’améliore ni DICO ni MEMO ni THER. L’ordre de déclenchement des lecteurs reste fourni.
- **Transversale.** R distingue exemplaire et adresse, M et E recherchent des producteurs dont la portée et l’instant conviennent, G classe les consultations. Les profils de mesure et d’adresse directe figurent dans les 29 décisions, les trois services d’examen ou de clôture se répartissent en 23 consultations et six validations. Le pas adjacent est utile dans le retrait ciblé.
- **Réflexive.** La vérification de la portée des opérations intellectuelles reste à éprouver. Aucun souvenir de C n’a servi au jeu.

Les liens L53 à L61 séparent choix, résultat et prix. La même extraction recense 46 clauses, 20 chaînes de preuves contre 19 précédemment, et toujours 18 formes citées parmi les 900 de l’atlas. Deux des neuf ruptures apparaissent comme une demande au cours, une seule mobilise une chaîne. Ce résultat dépend de l’instrumentation des cours et ne permet aucune extrapolation vers les autres raisonnements.

## Recalcul

Politique [5a6a7ae4e](https://github.com/yannick-fontan-1981/sra-playground/tree/5a6a7ae4e107396af9f579c17a95a4442cef64e3). Node 24, 125 tests. Les scripts de contrôle restent hors de la salle de K.

```sh
node scripts/unified/transmission/view-results.mjs
node scripts/unified/transmission/view-readings.mjs
node scripts/unified/transmission/view-growth.mjs
node --test --test-concurrency=1 tests/unified/cross-readings.test.mjs tests/unified/serial-exchange.test.mjs tests/unified/growth-inventory.test.mjs tests/unified/series-growth.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/cohort-growth.test.mjs tests/unified/composed-services.test.mjs tests/unified/projected-sequences.test.mjs tests/unified/pattern-growth.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/translated-actions.test.mjs tests/unified/transcription-growth.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/useful-report.test.mjs tests/unified/prospective-inquiry.test.mjs tests/unified/forecast-report.test.mjs tests/unified/transport-obligations.test.mjs tests/unified/impulse-growth.test.mjs tests/unified/scope-experiments.test.mjs tests/unified/address-growth.test.mjs tests/unified/measurement-report.test.mjs tests/unified/evidence-preservation.test.mjs tests/unified/sustained-operation.test.mjs tests/unified/duration-growth.test.mjs tests/unified/addressed-comparison.test.mjs tests/unified/view-growth.test.mjs
```

Le prochain écart natif étudié est celui de [MEMO](distillation/MEMO-L1.md) au troisième niveau. K et H se séparent au 23e geste. L’examen distingue l’adresse d’un objet, la reconnaissance de son contenu et la continuité de sa fonction. Le pilote, H, U447z, AC en pause et le site restent inchangés. D demeure fermé.
